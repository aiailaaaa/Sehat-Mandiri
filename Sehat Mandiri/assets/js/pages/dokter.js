(() => {
  'use strict';

  const S = window.ClinicStore;
  const pageState = {
    tab: 'today', // 'today' | 'history'
    selectedDoctorId: 1,
    activeQueueId: null,
    examDraft: null,
    mobileSidebarOpen: false,
  };

  function initExamDraft(queue) {
    const doc = S.getDoctor(queue.id_dokter);
    pageState.activeQueueId = queue.id_antrean;
    pageState.examDraft = {
      id_antrean: queue.id_antrean,
      keluhan: queue.keluhan_awal || '',
      diagnosis: '',
      tindakan: `Konsultasi ${doc ? doc.poli : 'Dokter'}`,
      biaya_jasa: doc ? Number(doc.tarif_jasa) : 50000,
      resep_obat: [
        { nama_obat: 'Paracetamol 500mg', dosis: '3x1 tablet sesudah makan', jumlah: 10, harga_satuan: 1500 },
      ],
    };
  }

  function updateExamTotalsOnly() {
    if (!pageState.examDraft) return;
    const totalObat = pageState.examDraft.resep_obat.reduce(
      (sum, item) => sum + (Number(item.jumlah) || 0) * (Number(item.harga_satuan) || 0),
      0
    );
    const el = document.getElementById('exam-total-preview');
    if (el) {
      el.textContent = S.formatRupiah((Number(pageState.examDraft.biaya_jasa) || 0) + totalObat);
    }
  }

  function render() {
    const data = S.getData();
    const root = document.getElementById('dokter-root');
    if (!data || !root) return;

    const today = S.getTodayStr();
    const activeDoc = S.getDoctor(pageState.selectedDoctorId) || data.doctors[0];
    const docQueues = data.queues.filter(
      (q) => q.tanggal_antrean === today && Number(q.id_dokter) === Number(activeDoc.id_dokter) && q.status !== 'Dibatalkan'
    );
    const waitCount = docQueues.filter((q) => q.status === 'Menunggu').length;
    const examCount = docQueues.filter((q) => q.status === 'Diperiksa').length;
    const doneCount = docQueues.filter((q) => q.status === 'Selesai').length;

    if (!pageState.activeQueueId) {
      const inProgress = docQueues.find((q) => q.status === 'Diperiksa');
      if (inProgress) initExamDraft(inProgress);
    }

    const navItems = [
      { id: 'today', label: 'Pasien Hari Ini', icon: 'stethoscope', count: docQueues.length },
      { id: 'history', label: 'Riwayat Periksa', icon: 'file-text', count: null },
    ];

    const pageHeaderTitle = pageState.tab === 'today' ? 'Antrean & Pemeriksaan Pasien' : 'Riwayat Pemeriksaan Dokter';
    const pageHeaderSub = `${activeDoc.nama_dokter} · ${activeDoc.poli}`;

    let contentHtml = '';
    if (pageState.tab === 'history') {
      contentHtml = renderHistoryTab(activeDoc);
    } else {
      const activeQueue = docQueues.find((q) => Number(q.id_antrean) === Number(pageState.activeQueueId)) || null;
      contentHtml = `
        <div class="split-grid">
          <div class="panel">
            <div class="panel-header">
              <div>
                <h2 class="panel-title">Daftar Antrean Hari Ini</h2>
                <div class="panel-subtitle">Khusus jadwal praktik ${S.esc(activeDoc.nama_dokter)}</div>
              </div>
              <span class="badge">${docQueues.length} Pasien</span>
            </div>
            <div class="table-wrap flush">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Pasien</th>
                    <th>Keluhan Awal</th>
                    <th>Status</th>
                    <th style="text-align: right;">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${docQueues.length === 0
          ? `<tr><td colspan="5">${S.emptyStateHtml('stethoscope', 'Belum Ada Antrean', 'Belum ada pasien terdaftar untuk jadwal dokter ini hari ini.')}</td></tr>`
          : docQueues.map((q) => {
            const p = S.getPatient(q.id_pasien);
            const selected = Number(pageState.activeQueueId) === Number(q.id_antrean);
            return `
                          <tr class="${selected ? 'row-selected' : ''}">
                            <td class="mono" style="font-weight: 600;">${S.esc(q.nomor_antrean)}</td>
                            <td>
                              <div style="font-weight: 500;">${S.esc(p ? p.nama_lengkap : '-')}</div>
                              <div class="mono" style="font-size: 11px; color: var(--text-muted);">${S.esc(p ? p.no_rm : '')} · ${S.esc(q.sumber_daftar)}</div>
                            </td>
                            <td style="max-width: 180px;">${S.esc(q.keluhan_awal)}</td>
                            <td>${S.statusPill(q.status)}</td>
                            <td style="text-align: right;">
                              ${q.status === 'Menunggu'
                ? `<button type="button" class="btn btn-sm btn-primary" data-doc-call="${q.id_antrean}">Panggil</button>`
                : q.status === 'Diperiksa'
                  ? `<button type="button" class="btn btn-sm" data-doc-open="${q.id_antrean}">Periksa</button>`
                  : `<button type="button" class="btn btn-sm btn-ghost" data-doc-view="${q.id_antrean}">Lihat RM</button>`
              }
                            </td>
                          </tr>
                        `;
          }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            ${renderExamPanel(activeQueue)}
          </div>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="staff-shell">
        <aside class="sidebar ${pageState.mobileSidebarOpen ? 'open' : ''}">
          <div class="sidebar-top">
            <div class="brand-block">
              <a href="index.html" class="brand-lockup">
                <div class="brand-mark"><i data-lucide="activity"></i></div>
                <div>
                  <div class="brand-name">Klinik Sehat Mandiri</div>
                  <div class="brand-sub">Modul Dokter Pemeriksa</div>
                </div>
              </a>
            </div>
            <div class="nav-section">
              <div class="nav-label">Menu Dokter</div>
              ${navItems.map((item) => `
                <button type="button" class="nav-item ${pageState.tab === item.id ? 'active' : ''}" data-doc-tab="${item.id}">
                  <i data-lucide="${item.icon}"></i>
                  <span>${S.esc(item.label)}</span>
                  ${item.count !== null ? `<span class="nav-count">${item.count}</span>` : ''}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="sidebar-footer">
            <span class="role-switcher-label">Pindah Halaman / Peran</span>
            <div class="role-switcher-list">
              ${S.renderRoleSwitcherLinks('dokter')}
            </div>
            <div class="sidebar-utility">
              <button type="button" class="btn btn-sm" id="btn-reset-demo" style="width: 100%;">
                <i data-lucide="rotate-ccw"></i> Reset Data Demo
              </button>
            </div>
          </div>
        </aside>

        <div class="main-area">
          <header class="topbar">
            <div class="topbar-left">
              <button type="button" class="mobile-menu-btn" id="btn-mobile-menu" aria-label="Buka Menu">
                <i data-lucide="menu"></i>
              </button>
              <div class="topbar-breadcrumb">
                <span>Dokter</span>
                <span>/</span>
                <strong>${S.esc(pageHeaderTitle)}</strong>
              </div>
            </div>
            <div class="topbar-actions">
              <select class="form-control form-control-sm" id="select-active-doctor" style="width: auto;" aria-label="Pilih Dokter Aktif">
                ${data.doctors.map((d) => `
                  <option value="${d.id_dokter}" ${Number(activeDoc.id_dokter) === Number(d.id_dokter) ? 'selected' : ''}>
                    ${S.esc(d.nama_dokter)} (${S.esc(d.poli)})
                  </option>
                `).join('')}
              </select>
              <button type="button" class="btn btn-sm" id="btn-sync-now"><i data-lucide="refresh-cw"></i> Sync</button>
            </div>
          </header>

          <main class="workspace">
            <div class="page-header">
              <div>
                <h1 class="page-title">${S.esc(pageHeaderTitle)}</h1>
                <p class="page-subtitle">${S.esc(pageHeaderSub)} · ${S.esc(S.getTodayDay())}, ${S.formatDateId(today)}</p>
              </div>
            </div>

            <div class="kpi-grid cols-3">
              <div class="kpi-card highlight">
                <div>
                  <div class="kpi-label">Total Pasien Dokter Hari Ini</div>
                  <div class="kpi-value">${docQueues.length}</div>
                  <div class="kpi-note">${S.esc(activeDoc.poli)}</div>
                </div>
                <div class="kpi-icon"><i data-lucide="users"></i></div>
              </div>
              <div class="kpi-card">
                <div>
                  <div class="kpi-label">Menunggu &amp; Sedang Diperiksa</div>
                  <div class="kpi-value">${waitCount + examCount}</div>
                  <div class="kpi-note">${waitCount} menunggu · ${examCount} diperiksa</div>
                </div>
                <div class="kpi-icon"><i data-lucide="stethoscope"></i></div>
              </div>
              <div class="kpi-card">
                <div>
                  <div class="kpi-label">Selesai Diperiksa</div>
                  <div class="kpi-value">${doneCount}</div>
                  <div class="kpi-note">Resep diteruskan ke kasir</div>
                </div>
                <div class="kpi-icon"><i data-lucide="check-circle-2"></i></div>
              </div>
            </div>

            ${contentHtml}
          </main>
        </div>
      </div>
    `;
    S.refreshIcons();
  }

  function renderExamPanel(activeQueue) {
    const data = S.getData();
    if (!activeQueue || !pageState.examDraft || activeQueue.status === 'Selesai') {
      return `
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">Form Rekam Medis &amp; Resep Obat</h2>
          </div>
          <div class="panel-body">
            ${S.emptyStateHtml(
        'file-plus',
        'Belum Ada Pasien Dipilih',
        'Klik tombol Panggil pada pasien berstatus Menunggu atau Periksa pada pasien berstatus Diperiksa untuk mencatat hasil pemeriksaan.'
      )}
          </div>
        </div>
      `;
    }

    const p = S.getPatient(activeQueue.id_pasien);
    const prevRecords = data.medical_records.filter((r) => Number(r.id_pasien) === Number(p.id_pasien));
    const draft = pageState.examDraft;
    const totalObat = draft.resep_obat.reduce(
      (sum, item) => sum + (Number(item.jumlah) || 0) * (Number(item.harga_satuan) || 0),
      0
    );

    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Pemeriksaan: ${S.esc(p ? p.nama_lengkap : '-')} (${S.esc(activeQueue.nomor_antrean)})</h2>
            <div class="panel-subtitle">No. RM: <span class="mono">${S.esc(p ? p.no_rm : '-')}</span> · Usia: ${S.calcAge(p ? p.tanggal_lahir : '')}</div>
          </div>
          ${S.statusPill(activeQueue.status)}
        </div>
        <div class="panel-body">
          ${prevRecords.length > 0 ? `
            <div class="inline-note" style="margin-bottom: 12px;">
              <strong>Riwayat terakhir (${S.formatDateId(prevRecords[prevRecords.length - 1].tanggal_periksa)}):</strong>
              ${S.esc(prevRecords[prevRecords.length - 1].diagnosis)} — ${S.esc(prevRecords[prevRecords.length - 1].tindakan)}
            </div>
          ` : ''}

          <form id="form-doctor-exam">
            <div class="form-grid">
              <div class="form-group full">
                <label class="form-label" for="exam-keluhan">Keluhan Utama / Anamnesis</label>
                <textarea id="exam-keluhan" class="form-control" rows="2" required>${S.esc(draft.keluhan)}</textarea>
              </div>
              <div class="form-group full">
                <label class="form-label" for="exam-diagnosis">Diagnosis (ICD-10 / Deskripsi)</label>
                <input type="text" id="exam-diagnosis" class="form-control" value="${S.esc(draft.diagnosis)}" placeholder="Contoh: Dispepsia Fungsional (K30) / ISPA (J06.9)" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="exam-service-preset">Pilih Paket Tindakan</label>
                <select id="exam-service-preset" class="form-control form-control-sm">
                  <option value="">-- Pilih dari katalog klinik --</option>
                  ${data.catalog_services.map((srv, idx) => `
                    <option value="${idx}">${S.esc(srv.nama_tindakan)} (${S.formatRupiah(srv.tarif)})</option>
                  `).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="exam-biaya-jasa">Biaya Jasa Pemeriksaan (Rp)</label>
                <input type="number" id="exam-biaya-jasa" class="form-control mono" min="0" step="1000" value="${Number(draft.biaya_jasa)}" required />
              </div>
              <div class="form-group full">
                <label class="form-label" for="exam-tindakan">Tindakan Medis</label>
                <input type="text" id="exam-tindakan" class="form-control" value="${S.esc(draft.tindakan)}" required />
              </div>
            </div>

            <hr class="divider" />

            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
              <div style="font-weight: 600; font-size: 13.5px;">Resep Obat (Terhubung ke Kasir)</div>
              <button type="button" class="btn btn-sm btn-primary" id="btn-add-resep-row"><i data-lucide="plus"></i> Tambah Obat</button>
            </div>

            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${draft.resep_obat.length === 0
        ? `<div style="text-align: center; color: var(--text-muted); padding: 18px; border: 1px dashed var(--border); border-radius: var(--radius-sm);">Belum ada obat diresepkan. Klik <strong>+ Tambah Obat</strong>.</div>`
        : draft.resep_obat.map((row, idx) => `
                    <div style="border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 12px; background: var(--bg-subtle);">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent);">
                          Obat #${idx + 1}
                        </span>
                        <button type="button" class="btn btn-ghost btn-sm" data-remove-resep="${idx}" style="color: #dc2626; padding: 2px 6px;" title="Hapus obat ini">
                          <i data-lucide="trash-2"></i> Hapus
                        </button>
                      </div>

                      <div class="form-grid" style="gap: 10px;">
                        <div class="form-group">
                          <label class="form-label" style="font-size: 11.5px;">Pilih Katalog Obat</label>
                          <select class="form-control" data-resep-catalog="${idx}" style="font-size: 13px;">
                            <option value="">-- Pilih dari Katalog --</option>
                            ${data.catalog_medicines.map((med) => `
                              <option value="${S.esc(med.nama_obat)}" ${row.nama_obat === med.nama_obat ? 'selected' : ''}>
                                ${S.esc(med.nama_obat)}
                              </option>
                            `).join('')}
                          </select>
                        </div>

                        <div class="form-group">
                          <label class="form-label" style="font-size: 11.5px;">Nama Obat (Tampil di Resep &amp; Kasir)</label>
                          <input type="text" class="form-control" style="font-size: 13.5px; font-weight: 500;" data-resep-field="nama_obat" data-resep-idx="${idx}" value="${S.esc(row.nama_obat)}" placeholder="Ketik nama obat..." required />
                        </div>

                        <div class="form-group full">
                          <label class="form-label" style="font-size: 11.5px;">Aturan Pakai / Dosis</label>
                          <input type="text" class="form-control" style="font-size: 13.5px;" data-resep-field="dosis" data-resep-idx="${idx}" value="${S.esc(row.dosis)}" placeholder="Contoh: 3x1 tablet sesudah makan" />
                        </div>

                        <div class="form-group">
                          <label class="form-label" style="font-size: 11.5px;">Jumlah (Qty)</label>
                          <input type="number" class="form-control mono" style="font-size: 14px; font-weight: 600;" min="1" data-resep-field="jumlah" data-resep-idx="${idx}" value="${Number(row.jumlah)}" required />
                        </div>

                        <div class="form-group">
                          <label class="form-label" style="font-size: 11.5px;">Harga Satuan (Rp)</label>
                          <input type="number" class="form-control mono" style="font-size: 14px; font-weight: 600;" min="0" step="500" data-resep-field="harga_satuan" data-resep-idx="${idx}" value="${Number(row.harga_satuan)}" required />
                        </div>
                      </div>
                    </div>
                  `).join('')}
            </div>

            <div style="margin-top: 12px; padding: 11px 12px; background: var(--bg-subtle); border: 1px solid var(--border); border-radius: var(--radius-sm); display: flex; justify-content: space-between; font-size: 13px;">
              <span>Estimasi Tagihan Kasir (Jasa + Obat):</span>
              <strong class="mono" id="exam-total-preview" style="font-size: 14.5px;">${S.formatRupiah(Number(draft.biaya_jasa) + totalObat)}</strong>
            </div>

            <div style="margin-top: 14px; display: flex; justify-content: flex-end;">
              <button type="submit" class="btn btn-primary"><i data-lucide="check"></i> Simpan &amp; Selesaikan Pemeriksaan</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderHistoryTab(activeDoc) {
    const data = S.getData();
    const records = data.medical_records
      .filter((r) => Number(r.id_dokter) === Number(activeDoc.id_dokter))
      .sort((a, b) => Number(b.id_rekam_medis) - Number(a.id_rekam_medis));

    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Waktu Periksa</th>
              <th>No. RM</th>
              <th>Pasien</th>
              <th>Keluhan &amp; Diagnosis</th>
              <th>Tindakan</th>
              <th class="num">Total Biaya</th>
            </tr>
          </thead>
          <tbody>
            ${records.length === 0
        ? `<tr><td colspan="6">${S.emptyStateHtml('file-text', 'Belum Ada Riwayat Pemeriksaan', `Belum ada rekam medis yang dicatat oleh ${activeDoc.nama_dokter}.`)}</td></tr>`
        : records.map((rm) => {
          const p = S.getPatient(rm.id_pasien);
          return `
                    <tr>
                      <td>${S.formatDateTimeId(rm.tanggal_periksa)}</td>
                      <td class="mono">${S.esc(p ? p.no_rm : '-')}</td>
                      <td style="font-weight: 500;">${S.esc(p ? p.nama_lengkap : '-')}</td>
                      <td>
                        <div style="font-weight: 500;">${S.esc(rm.diagnosis)}</div>
                        <div style="font-size: 11.5px; color: var(--text-muted);">${S.esc(rm.keluhan)}</div>
                      </td>
                      <td>${S.esc(rm.tindakan)}</td>
                      <td class="num">${S.formatRupiah(Number(rm.biaya_jasa) + Number(rm.biaya_obat))}</td>
                    </tr>
                  `;
        }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function openViewRecordModal(queueId) {
    const data = S.getData();
    const rm = data.medical_records.find((r) => Number(r.id_antrean) === Number(queueId));
    if (!rm) {
      S.toast('Rekam medis tidak ditemukan.', true);
      return;
    }
    const p = S.getPatient(rm.id_pasien);
    const d = S.getDoctor(rm.id_dokter);
    const resep = Array.isArray(rm.resep_obat) ? rm.resep_obat : [];

    S.openModal(
      `Rekam Medis — ${p ? p.nama_lengkap : '-'}`,
      `
        <div class="kv-grid" style="margin-bottom: 12px;">
          <div>
            <div class="kv-item-label">No. RM</div>
            <div class="kv-item-val mono">${S.esc(p ? p.no_rm : '-')}</div>
          </div>
          <div>
            <div class="kv-item-label">Dokter Pemeriksa</div>
            <div class="kv-item-val">${S.esc(d ? d.nama_dokter : '-')}</div>
          </div>
          <div>
            <div class="kv-item-label">Waktu Periksa</div>
            <div class="kv-item-val">${S.formatDateTimeId(rm.tanggal_periksa)}</div>
          </div>
        </div>
        <hr class="divider" />
        <div style="margin-bottom: 8px;"><strong>Keluhan:</strong> ${S.esc(rm.keluhan)}</div>
        <div style="margin-bottom: 8px;"><strong>Diagnosis:</strong> ${S.esc(rm.diagnosis)}</div>
        <div style="margin-bottom: 12px;"><strong>Tindakan:</strong> ${S.esc(rm.tindakan)}</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Obat</th><th>Aturan Pakai</th><th class="num">Qty</th><th class="num">Subtotal</th></tr>
            </thead>
            <tbody>
              ${resep.map((o) => `
                <tr>
                  <td>${S.esc(o.nama_obat)}</td>
                  <td>${S.esc(o.dosis)}</td>
                  <td class="num">${S.esc(o.jumlah)}</td>
                  <td class="num">${S.formatRupiah(Number(o.jumlah) * Number(o.harga_satuan))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `,
      `<button type="button" class="btn" data-close-modal="1">Tutup</button>`
    );
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('click', async (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      if (target.closest('#btn-mobile-menu')) {
        pageState.mobileSidebarOpen = !pageState.mobileSidebarOpen;
        render();
        return;
      }

      const tabBtn = target.closest('[data-doc-tab]');
      if (tabBtn) {
        pageState.tab = tabBtn.getAttribute('data-doc-tab');
        pageState.mobileSidebarOpen = false;
        render();
        return;
      }

      if (target.closest('#btn-sync-now')) {
        await S.refresh();
        S.toast('Data disinkronkan.');
        return;
      }

      if (target.closest('#btn-reset-demo')) {
        try {
          const res = await S.resetDemo();
          pageState.activeQueueId = null;
          pageState.examDraft = null;
          S.toast(res.message);
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      const callBtn = target.closest('[data-doc-call]');
      if (callBtn) {
        const qId = Number(callBtn.getAttribute('data-doc-call'));
        try {
          await S.updateQueueStatus(qId, 'Diperiksa');
          const queue = S.getData().queues.find((q) => Number(q.id_antrean) === qId);
          if (queue) initExamDraft(queue);
          S.toast('Pasien dipanggil ke ruang periksa.');
          render();
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      const openBtn = target.closest('[data-doc-open]');
      if (openBtn) {
        const qId = Number(openBtn.getAttribute('data-doc-open'));
        const queue = S.getData().queues.find((q) => Number(q.id_antrean) === qId);
        if (queue) {
          initExamDraft(queue);
          render();
        }
        return;
      }

      const viewBtn = target.closest('[data-doc-view]');
      if (viewBtn) {
        openViewRecordModal(Number(viewBtn.getAttribute('data-doc-view')));
        return;
      }

      if (target.closest('#btn-add-resep-row') && pageState.examDraft) {
        pageState.examDraft.resep_obat.push({
          nama_obat: '',
          dosis: '3x1 sesudah makan',
          jumlah: 10,
          harga_satuan: 1500,
        });
        render();
        return;
      }

      const removeBtn = target.closest('[data-remove-resep]');
      if (removeBtn && pageState.examDraft) {
        pageState.examDraft.resep_obat.splice(Number(removeBtn.getAttribute('data-remove-resep')), 1);
        render();
      }
    });

    document.addEventListener('change', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const data = S.getData();

      if (target.id === 'select-active-doctor') {
        pageState.selectedDoctorId = Number(target.value);
        pageState.activeQueueId = null;
        pageState.examDraft = null;
        render();
        return;
      }

      if (target.id === 'exam-service-preset' && pageState.examDraft && data) {
        const idx = target.value;
        if (idx !== '') {
          const srv = data.catalog_services[Number(idx)];
          if (srv) {
            pageState.examDraft.tindakan = srv.nama_tindakan;
            pageState.examDraft.biaya_jasa = srv.tarif;
            const tEl = document.getElementById('exam-tindakan');
            const bEl = document.getElementById('exam-biaya-jasa');
            if (tEl) tEl.value = srv.nama_tindakan;
            if (bEl) bEl.value = srv.tarif;
            updateExamTotalsOnly();
          }
        }
        return;
      }

      if (target.hasAttribute('data-resep-catalog') && pageState.examDraft && data) {
        const idx = Number(target.getAttribute('data-resep-catalog'));
        const med = data.catalog_medicines.find((m) => m.nama_obat === target.value);
        if (med && pageState.examDraft.resep_obat[idx]) {
          pageState.examDraft.resep_obat[idx].nama_obat = med.nama_obat;
          pageState.examDraft.resep_obat[idx].dosis = med.default_dosis;
          pageState.examDraft.resep_obat[idx].harga_satuan = med.harga_satuan;
          render();
        }
      }
    });

    document.addEventListener('input', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement) || !pageState.examDraft) return;
      if (target.id === 'exam-keluhan') pageState.examDraft.keluhan = target.value;
      if (target.id === 'exam-diagnosis') pageState.examDraft.diagnosis = target.value;
      if (target.id === 'exam-tindakan') pageState.examDraft.tindakan = target.value;
      if (target.id === 'exam-biaya-jasa') {
        pageState.examDraft.biaya_jasa = Number(target.value) || 0;
        updateExamTotalsOnly();
      }
      if (target.hasAttribute('data-resep-field')) {
        const idx = Number(target.getAttribute('data-resep-idx'));
        const field = target.getAttribute('data-resep-field');
        if (pageState.examDraft.resep_obat[idx]) {
          pageState.examDraft.resep_obat[idx][field] =
            field === 'jumlah' || field === 'harga_satuan' ? Number(target.value) || 0 : target.value;
          updateExamTotalsOnly();
        }
      }
    });

    document.addEventListener('submit', async (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement) || form.id !== 'form-doctor-exam' || !pageState.examDraft) return;
      e.preventDefault();
      try {
        const res = await S.saveMedicalRecord(pageState.examDraft);
        pageState.activeQueueId = null;
        pageState.examDraft = null;
        S.toast(res.message);
      } catch (err) {
        S.toast(err.message, true);
      }
    });

    S.init(render);
  });
})();
