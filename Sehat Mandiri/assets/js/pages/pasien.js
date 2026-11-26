(() => {
  'use strict';

  const S = window.ClinicStore;
  const pageState = {
    tab: 'queue', // 'queue' | 'register' | 'status'
    verifiedPatient: null,
    selectedScheduleId: null,
    lastRegistered: null,
    lastQueue: null,
  };

  function render() {
    const data = S.getData();
    const container = document.getElementById('pasien-app');
    if (!data || !container) return;

    const today = S.getTodayStr();
    const todayDay = S.getTodayDay();

    const headerHtml = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Layanan Mandiri Pasien</h1>
          <p class="page-subtitle">Daftar pasien baru, ambil nomor antrean pemeriksaan, dan pantau status antrean secara real-time.</p>
        </div>
        <div class="page-actions">
          <span class="badge">${S.esc(todayDay)}, ${S.formatDateId(today)}</span>
        </div>
      </div>
    `;

    const tabsHtml = `
      <div class="portal-tabs" role="tablist">
        <button type="button" class="portal-tab ${pageState.tab === 'queue' ? 'active' : ''}" data-portal-tab="queue">
          <i data-lucide="ticket"></i> Ambil Antrean Mandiri
        </button>
        <button type="button" class="portal-tab ${pageState.tab === 'register' ? 'active' : ''}" data-portal-tab="register">
          <i data-lucide="user-plus"></i> Pendaftaran Pasien Baru
        </button>
        <button type="button" class="portal-tab ${pageState.tab === 'status' ? 'active' : ''}" data-portal-tab="status">
          <i data-lucide="clock"></i> Pantau Antrean &amp; Riwayat
        </button>
      </div>
    `;

    let bodyHtml = '';
    if (pageState.tab === 'queue') {
      bodyHtml = renderQueueTab(today, todayDay);
    } else if (pageState.tab === 'register') {
      bodyHtml = renderRegisterTab();
    } else {
      bodyHtml = renderStatusTab(today);
    }

    container.innerHTML = headerHtml + tabsHtml + bodyHtml;
    S.refreshIcons();
  }

  function renderQueueTab(today, todayDay) {
    const vp = pageState.verifiedPatient;
    const todaySchedules = S.getTodaySchedules();

    let verifiedHtml = '';
    if (vp) {
      verifiedHtml = `
        <div class="panel" style="margin-top: 16px;">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Identitas Pasien Terverifikasi</h2>
              <div class="panel-subtitle">Pilih jadwal praktik dokter yang tersedia hari ini (${S.esc(todayDay)}, ${S.formatDateId(today)})</div>
            </div>
            <span class="badge badge-teal mono">${S.esc(vp.no_rm)}</span>
          </div>
          <div class="panel-body">
            <div class="kv-grid">
              <div>
                <div class="kv-item-label">Nama Lengkap</div>
                <div class="kv-item-val">${S.esc(vp.nama_lengkap)}</div>
              </div>
              <div>
                <div class="kv-item-label">NIK</div>
                <div class="kv-item-val mono">${S.esc(vp.nik)}</div>
              </div>
              <div>
                <div class="kv-item-label">Tanggal Lahir</div>
                <div class="kv-item-val">${S.formatDateId(vp.tanggal_lahir)} (${S.calcAge(vp.tanggal_lahir)})</div>
              </div>
              <div>
                <div class="kv-item-label">No. HP</div>
                <div class="kv-item-val mono">${S.esc(vp.no_hp)}</div>
              </div>
            </div>

            <hr class="divider" />

            <div style="margin-bottom: 10px; font-weight: 600; font-size: 13px;">Jadwal Dokter Tersedia Hari Ini</div>
            <div class="schedule-list">
              ${todaySchedules.length === 0
          ? S.emptyStateHtml('calendar-x', 'Tidak Ada Jadwal Hari Ini', 'Belum ada dokter yang dijadwalkan praktik untuk hari ini.')
          : todaySchedules.map((sch) => {
            const doc = S.getDoctor(sch.id_dokter);
            if (!doc) return '';
            const count = S.countTodayQueueForDoctor(doc.id_dokter);
            const full = count >= sch.kuota_harian || sch.status_jadwal !== 'Tersedia' || !doc.status_aktif;
            const selected = Number(pageState.selectedScheduleId) === Number(sch.id_jadwal);
            return `
                      <button type="button" class="schedule-option ${selected ? 'selected' : ''}" data-select-schedule="${sch.id_jadwal}" ${full ? 'disabled' : ''}>
                        <div>
                          <div style="font-weight: 600; color: var(--text-primary);">${S.esc(doc.nama_dokter)}</div>
                          <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">
                            ${S.esc(doc.poli)} &middot; Jam ${S.esc(sch.jam_mulai)} -${S.esc(sch.jam_selesai)}
                          </div>
                        </div>
                        <div style="text-align: right;">
                          <div>${S.statusPill(full ? (sch.status_jadwal === 'Libur' ? 'Libur' : 'Penuh') : 'Tersedia')}</div>
                          <div class="mono" style="font-size: 11.5px; color: var(--text-muted); margin-top: 4px;">
                            Antrean: ${count}/${sch.kuota_harian}
                          </div>
                        </div>
                      </button>
                    `;
          }).join('')}
            </div>

            <form id="form-portal-take-queue" style="margin-top: 14px;">
              <div class="form-group">
                <label class="form-label" for="portal-keluhan">Keluhan Singkat (Opsional)</label>
                <input type="text" class="form-control" id="portal-keluhan" placeholder="Contoh: Demam sejak kemarin, kontrol rutin, sakit gigi" />
              </div>
              <div style="margin-top: 14px; display: flex; justify-content: flex-end; gap: 8px;">
                <button type="button" class="btn" id="btn-reset-verify">Ganti Pasien</button>
                <button type="submit" class="btn btn-primary" ${!pageState.selectedScheduleId ? 'disabled' : ''}>
                  <i data-lucide="check"></i> Ambil Nomor Antrean
                </button>
              </div>
            </form>
          </div>
        </div>
      `;
    }

    let queueReceiptHtml = '';
    if (pageState.lastQueue) {
      const q = pageState.lastQueue;
      const doc = S.getDoctor(q.id_dokter);
      queueReceiptHtml = `
        <div class="inline-note" style="margin-top: 16px; padding: 14px 16px; background: #ecfdf5; border: 1.5px solid #10b981; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
          <div>
            <div style="font-size: 15px; font-weight: 700; color: #065f46;">
              ✅ Anda sudah mendaftar, silakan tunggu antrian!
            </div>
            <div style="margin-top: 4px; font-size: 13px; color: #047857;">
              Nomor Antrean Anda: <strong class="mono" style="font-size: 15px;">${S.esc(q.nomor_antrean)}</strong> &middot;
              ${S.esc(doc ? `${doc.nama_dokter} (${doc.poli})` : '')} &middot; Status: <strong>${S.esc(q.status)}</strong>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-portal-tab="status">
            <i data-lucide="clock"></i> Pantau Antrean
          </button>
        </div>
      `;
    }

    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Verifikasi Pasien Lama</h2>
            <div class="panel-subtitle">Masukkan NIK (16 digit) atau Nomor Rekam Medis (No. RM) untuk mengambil antrean pemeriksaan hari ini.</div>
          </div>
        </div>
        <div class="panel-body">
          <form id="form-portal-verify" style="display: flex; gap: 8px; flex-wrap: wrap;">
            <input
              type="text"
              id="portal-verify-input"
              class="form-control"
              style="flex: 1; min-width: 220px;"
              placeholder="Masukkan NIK atau No. RM (contoh: RM-2026-0005)"
              value="${S.esc(vp ? vp.no_rm : '')}"
              required
            />
            <button type="submit" class="btn btn-primary"><i data-lucide="search"></i> Verifikasi Data</button>
          </form>
          <div style="margin-top: 10px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <span class="form-hint">Contoh cepat uji coba:</span>
            <button type="button" class="btn btn-sm" data-fill-verify="RM-2026-0005">RM-2026-0005 (Rina Kartika)</button>
            <button type="button" class="btn btn-sm" data-fill-verify="RM-2026-0006">RM-2026-0006 (Raka Pratama)</button>
            <button type="button" class="btn btn-sm" data-fill-verify="RM-2026-0001">RM-2026-0001 (Budi Santoso)</button>
          </div>
        </div>
      </div>
      ${queueReceiptHtml}
      ${verifiedHtml}
    `;
  }

  function renderRegisterTab() {
    const reg = pageState.lastRegistered;
    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Pendaftaran Pasien Baru Mandiri</h2>
            <div class="panel-subtitle">Lengkapi biodata di bawah ini untuk memperoleh Nomor Rekam Medis (No. RM) klinik secara otomatis.</div>
          </div>
        </div>
        <div class="panel-body">
          ${reg ? `
            <div class="inline-note" style="margin-bottom: 16px; padding: 14px 16px; background: #ecfdf5; border: 1.5px solid #10b981; border-radius: var(--radius-md);">
              <div style="font-size: 15px; font-weight: 700; color: #065f46;">✅ Anda sudah mendaftar! No. RM Anda: <span class="mono">${S.esc(reg.no_rm)}</span></div>
              <div style="margin-top: 4px; color: #047857;">Atas nama <strong>${S.esc(reg.nama_lengkap)}</strong> (NIK: <span class="mono">${S.esc(reg.nik)}</span>). Silakan lanjut ambil nomor antrean pemeriksaan.</div>
              <div style="margin-top: 10px;">
                <button type="button" class="btn btn-sm btn-primary" id="btn-reg-to-queue" data-rm="${S.esc(reg.no_rm)}">
                  Lanjut Ambil Antrean Hari Ini <i data-lucide="arrow-right"></i>
                </button>
              </div>
            </div>
          ` : ''}

          <form id="form-portal-register">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="reg-nik">NIK (16 Digit)</label>
                <input type="text" id="reg-nik" class="form-control mono" maxlength="16" pattern="[0-9]{16}" placeholder="3273010101950001" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-nama">Nama Lengkap (sesuai KTP)</label>
                <input type="text" id="reg-nama" class="form-control" placeholder="Nama lengkap pasien" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-tgl">Tanggal Lahir</label>
                <input type="date" id="reg-tgl" class="form-control" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-hp">Nomor HP / WhatsApp</label>
                <input type="text" id="reg-hp" class="form-control mono" placeholder="0812xxxxxxxx" required />
              </div>
              <div class="form-group full">
                <label class="form-label" for="reg-alamat">Alamat Lengkap</label>
                <textarea id="reg-alamat" class="form-control" rows="2" placeholder="Jalan, nomor rumah, kelurahan/kecamatan, kota" required></textarea>
              </div>
            </div>
            <div style="margin-top: 14px; display: flex; justify-content: flex-end;">
              <button type="submit" class="btn btn-primary"><i data-lucide="user-plus"></i> Daftar &amp; Terbitkan No. RM</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderStatusTab(today) {
    const data = S.getData();
    const patient = pageState.verifiedPatient;
    let contentHtml = '';

    if (patient) {
      const activeQueues = data.queues
        .filter((q) => Number(q.id_pasien) === Number(patient.id_pasien) && q.tanggal_antrean === today)
        .sort((a, b) => Number(b.id_antrean) - Number(a.id_antrean));

      const records = data.medical_records
        .filter((r) => Number(r.id_pasien) === Number(patient.id_pasien))
        .sort((a, b) => Number(b.id_rekam_medis) - Number(a.id_rekam_medis));

      const activeQueueSection = activeQueues.length === 0
        ? S.emptyStateHtml('ticket', 'Tidak Ada Antrean Aktif', `Belum ada nomor antrean terdaftar untuk hari ini (${S.formatDateId(today)}).`)
        : activeQueues.map((q) => {
          const doc = S.getDoctor(q.id_dokter);
          const aheadCount = data.queues.filter(
            (other) =>
              other.tanggal_antrean === today &&
              Number(other.id_dokter) === Number(q.id_dokter) &&
              Number(other.id_antrean) < Number(q.id_antrean) &&
              (other.status === 'Menunggu' || other.status === 'Diperiksa')
          ).length;

          return `
              <div style="border: 1px solid var(--border); border-radius: var(--radius-md); padding: 14px; margin-bottom: 10px; background: var(--bg-subtle);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
                  <div>
                    <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em;">Nomor Antrean Hari Ini</div>
                    <div class="mono" style="font-size: 28px; font-weight: 700; color: var(--text-primary); line-height: 1.2; margin-top: 2px;">
                      ${S.esc(q.nomor_antrean)}
                    </div>
                    <div style="font-size: 13px; font-weight: 500; margin-top: 4px;">
                      ${S.esc(doc ? doc.nama_dokter : '-')} &middot; ${S.esc(doc ? doc.poli : '-')}
                    </div>
                  </div>
                  <div style="text-align: right;">
                    ${S.statusPill(q.status)}
                    <div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">
                      ${q.status === 'Menunggu' ? `Anda sudah mendaftar, silakan tunggu antrian (${aheadCount} pasien di depan)` : ''}
                      ${q.status === 'Diperiksa' ? 'Silakan menuju ruang periksa dokter' : ''}
                      ${q.status === 'Selesai' ? 'Pemeriksaan selesai, lanjut ke kasir bila ada tagihan' : ''}
                    </div>
                  </div>
                </div>
              </div>
            `;
        }).join('');

      const historySection = records.length === 0
        ? S.emptyStateHtml('file-text', 'Belum Ada Riwayat Kunjungan', 'Riwayat pemeriksaan dokter dan resep obat akan tampil di sini setelah selesai diperiksa.')
        : records.map((rm) => {
          const doc = S.getDoctor(rm.id_dokter);
          const trx = data.transactions.find((t) => Number(t.id_rekam_medis) === Number(rm.id_rekam_medis));
          const resepList = Array.isArray(rm.resep_obat) ? rm.resep_obat : [];
          return `
              <div style="border: 1px solid var(--border); border-radius: var(--radius-md); padding: 14px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px;">
                  <div>
                    <span style="font-weight: 600;">${S.formatDateTimeId(rm.tanggal_periksa)}</span>
                    <span style="color: var(--text-muted);"> &middot; ${S.esc(doc ? `${doc.nama_dokter} (${doc.poli})` : '-')}</span>
                  </div>
                  ${trx ? S.statusPill(trx.status_bayar) : ''}
                </div>
                <div class="kv-grid" style="margin-bottom: 10px;">
                  <div>
                    <div class="kv-item-label">Keluhan</div>
                    <div class="kv-item-val" style="font-weight: 400;">${S.esc(rm.keluhan)}</div>
                  </div>
                  <div>
                    <div class="kv-item-label">Diagnosis</div>
                    <div class="kv-item-val">${S.esc(rm.diagnosis)}</div>
                  </div>
                  <div>
                    <div class="kv-item-label">Tindakan</div>
                    <div class="kv-item-val" style="font-weight: 400;">${S.esc(rm.tindakan)}</div>
                  </div>
                </div>
                <div style="font-size: 11px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; text-transform: uppercase;">Resep Obat</div>
                ${resepList.length === 0 ? '<div class="form-hint">Tidak ada resep obat.</div>' : `
                  <div class="table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr><th>Nama Obat</th><th>Aturan Pakai / Dosis</th><th class="num">Jumlah</th></tr>
                      </thead>
                      <tbody>
                        ${resepList.map((o) => `
                          <tr>
                            <td>${S.esc(o.nama_obat)}</td>
                            <td>${S.esc(o.dosis)}</td>
                            <td class="num">${S.esc(o.jumlah)}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>
                `}
              </div>
            `;
        }).join('');

      contentHtml = `
        <div class="panel" style="margin-top: 16px;">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Status Antrean Aktif — ${S.esc(patient.nama_lengkap)}</h2>
              <div class="panel-subtitle">No. RM: <span class="mono">${S.esc(patient.no_rm)}</span> &middot; Tersinkron otomatis</div>
            </div>
            <button type="button" class="btn btn-sm" id="btn-refresh-portal"><i data-lucide="refresh-cw"></i> Muat Ulang</button>
          </div>
          <div class="panel-body">${activeQueueSection}</div>
        </div>

        <div class="panel" style="margin-top: 16px;">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Riwayat Kunjungan &amp; Resep Obat</h2>
              <div class="panel-subtitle">Ringkasan pemeriksaan dokter dan daftar resep obat Anda</div>
            </div>
          </div>
          <div class="panel-body">${historySection}</div>
        </div>
      `;
    }

    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Cek Status Antrean &amp; Riwayat Kunjungan</h2>
            <div class="panel-subtitle">Masukkan NIK atau No. RM untuk melihat status antrean real-time serta riwayat resep obat.</div>
          </div>
        </div>
        <div class="panel-body">
          <form id="form-portal-status-lookup" style="display: flex; gap: 8px; flex-wrap: wrap;">
            <input
              type="text"
              id="portal-status-input"
              class="form-control"
              style="flex: 1; min-width: 220px;"
              placeholder="Masukkan NIK atau No. RM (contoh: RM-2026-0001 / RM-2026-0003)"
              value="${S.esc(patient ? patient.no_rm : '')}"
              required
            />
            <button type="submit" class="btn btn-primary"><i data-lucide="search"></i> Cek Status</button>
          </form>
          <div style="margin-top: 10px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <span class="form-hint">Contoh cepat:</span>
            <button type="button" class="btn btn-sm" data-fill-status="RM-2026-0003">RM-2026-0003 (Menunggu)</button>
            <button type="button" class="btn btn-sm" data-fill-status="RM-2026-0002">RM-2026-0002 (Diperiksa)</button>
            <button type="button" class="btn btn-sm" data-fill-status="RM-2026-0001">RM-2026-0001 (Selesai &amp; Riwayat)</button>
          </div>
        </div>
      </div>
      ${contentHtml}
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const roleJump = document.getElementById('portal-role-jump');
    if (roleJump) {
      roleJump.addEventListener('change', (e) => {
        window.location.href = e.target.value;
      });
    }

    document.addEventListener('click', async (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const tabBtn = target.closest('[data-portal-tab]');
      if (tabBtn) {
        pageState.tab = tabBtn.getAttribute('data-portal-tab');
        render();
        return;
      }

      const fillVerify = target.closest('[data-fill-verify]');
      if (fillVerify) {
        try {
          const res = await S.verifyPatient(fillVerify.getAttribute('data-fill-verify'));
          pageState.verifiedPatient = res.patient;
          pageState.selectedScheduleId = null;
          pageState.lastQueue = null;
          render();
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      const fillStatus = target.closest('[data-fill-status]');
      if (fillStatus) {
        try {
          const res = await S.verifyPatient(fillStatus.getAttribute('data-fill-status'));
          pageState.verifiedPatient = res.patient;
          render();
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      const regToQueue = target.closest('#btn-reg-to-queue');
      if (regToQueue) {
        try {
          const res = await S.verifyPatient(regToQueue.getAttribute('data-rm'));
          pageState.verifiedPatient = res.patient;
          pageState.tab = 'queue';
          pageState.selectedScheduleId = null;
          render();
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      if (target.closest('#btn-reset-verify')) {
        pageState.verifiedPatient = null;
        pageState.selectedScheduleId = null;
        render();
        return;
      }

      const selectSchedBtn = target.closest('[data-select-schedule]');
      if (selectSchedBtn && !selectSchedBtn.disabled) {
        pageState.selectedScheduleId = Number(selectSchedBtn.getAttribute('data-select-schedule'));
        render();
        return;
      }

      if (target.closest('#btn-refresh-portal')) {
        await S.refresh();
        S.toast('Data antrean diperbarui.');
      }
    });

    document.addEventListener('submit', async (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      e.preventDefault();

      try {
        if (form.id === 'form-portal-verify') {
          const idVal = document.getElementById('portal-verify-input').value.trim();
          const res = await S.verifyPatient(idVal);
          pageState.verifiedPatient = res.patient;
          pageState.selectedScheduleId = null;
          pageState.lastQueue = null;
          S.toast(`Data ${res.patient.nama_lengkap} terverifikasi.`);
          render();
        } else if (form.id === 'form-portal-take-queue') {
          if (!pageState.verifiedPatient || !pageState.selectedScheduleId) return;
          const keluhan = document.getElementById('portal-keluhan').value.trim();
          const res = await S.createQueue({
            id_pasien: pageState.verifiedPatient.id_pasien,
            id_jadwal: pageState.selectedScheduleId,
            sumber_daftar: 'Mandiri',
            keluhan_awal: keluhan,
          });
          pageState.lastQueue = res.queue;
          S.toast(`Sudah mendaftar! Nomor antrean ${res.queue.nomor_antrean}, silakan tunggu antrian.`);
          render();
        } else if (form.id === 'form-portal-register') {
          const res = await S.registerPatient({
            nik: document.getElementById('reg-nik').value.trim(),
            nama_lengkap: document.getElementById('reg-nama').value.trim(),
            tanggal_lahir: document.getElementById('reg-tgl').value,
            no_hp: document.getElementById('reg-hp').value.trim(),
            alamat: document.getElementById('reg-alamat').value.trim(),
          });
          pageState.lastRegistered = res.patient;
          S.toast(`Anda sudah mendaftar! No. RM: ${res.patient.no_rm}. Silakan lanjut ambil antrean.`);
          render();
        } else if (form.id === 'form-portal-status-lookup') {
          const idVal = document.getElementById('portal-status-input').value.trim();
          const res = await S.verifyPatient(idVal);
          pageState.verifiedPatient = res.patient;
          render();
        }
      } catch (err) {
        S.toast(err.message, true);
      }
    });

    S.init(render);
  });
})();