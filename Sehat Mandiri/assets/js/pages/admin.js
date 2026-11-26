(() => {
  'use strict';

  const S = window.ClinicStore;
  const pageState = {
    tab: 'queues', // 'queues' | 'patients' | 'schedules'
    filterStatus: 'ALL',
    filterDoctor: 'ALL',
    patientSearch: '',
    mobileSidebarOpen: false,
  };

  function render() {
    const data = S.getData();
    const root = document.getElementById('admin-root');
    if (!data || !root) return;

    const today = S.getTodayStr();
    const todayDay = S.getTodayDay();
    const todayQueues = data.queues.filter((q) => q.tanggal_antrean === today);
    const countWait = todayQueues.filter((q) => q.status === 'Menunggu').length;
    const countExam = todayQueues.filter((q) => q.status === 'Diperiksa').length;
    const countDone = todayQueues.filter((q) => q.status === 'Selesai').length;

    const navItems = [
      { id: 'queues', label: 'Antrean Harian', icon: 'clipboard-list', count: todayQueues.length },
      { id: 'patients', label: 'Data Pasien', icon: 'users', count: data.patients.length },
      { id: 'schedules', label: 'Jadwal Dokter', icon: 'calendar', count: data.schedules.length },
    ];

    const pageTitles = {
      queues: {
        title: 'Manajemen Antrean Harian',
        sub: 'Pantau dan kelola antrean pasien mandiri maupun walk-in untuk hari ini.',
      },
      patients: {
        title: 'Master Data Pasien',
        sub: 'Cari riwayat pasien terdaftar, daftarkan pasien walk-in, atau buat antrean baru.',
      },
      schedules: {
        title: 'Jadwal Praktik Dokter',
        sub: 'Atur jam layanan, kuota harian, dan ketersediaan dokter pada Portal Pasien.',
      },
    };
    const meta = pageTitles[pageState.tab];

    let contentHtml = '';
    if (pageState.tab === 'queues') {
      contentHtml = renderQueuesTab(todayQueues);
    } else if (pageState.tab === 'patients') {
      contentHtml = renderPatientsTab(data.patients);
    } else {
      contentHtml = renderSchedulesTab(data.schedules, todayDay);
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
                  <div class="brand-sub">Meja Depan &amp; Resepsionis</div>
                </div>
              </a>
            </div>
            <div class="nav-section">
              <div class="nav-label">Menu Admin</div>
              ${navItems.map((item) => `
                <button type="button" class="nav-item ${pageState.tab === item.id ? 'active' : ''}" data-admin-tab="${item.id}">
                  <i data-lucide="${item.icon}"></i>
                  <span>${S.esc(item.label)}</span>
                  <span class="nav-count">${item.count}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="sidebar-footer">
            <span class="role-switcher-label">Pindah Halaman / Peran</span>
            <div class="role-switcher-list">
              ${S.renderRoleSwitcherLinks('admin')}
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
                <span>Admin</span>
                <span>/</span>
                <strong>${S.esc(meta.title)}</strong>
              </div>
            </div>
            <div class="topbar-actions">
              <span class="badge">${S.esc(todayDay)}, ${S.formatDateId(today)}</span>
              <button type="button" class="btn btn-sm" id="btn-sync-now"><i data-lucide="refresh-cw"></i> Sync</button>
            </div>
          </header>

          <main class="workspace">
            <div class="page-header">
              <div>
                <h1 class="page-title">${S.esc(meta.title)}</h1>
                <p class="page-subtitle">${S.esc(meta.sub)}</p>
              </div>
              <div class="page-actions">
                <button type="button" class="btn btn-sm" id="btn-walkin-existing">
                  <i data-lucide="ticket"></i> Antrean Pasien Lama
                </button>
                <button type="button" class="btn btn-sm btn-primary" id="btn-walkin-new">
                  <i data-lucide="user-plus"></i> Daftar Pasien Walk-in
                </button>
              </div>
            </div>

            <div class="kpi-grid">
              <div class="kpi-card highlight">
                <div>
                  <div class="kpi-label">Total Antrean Hari Ini</div>
                  <div class="kpi-value">${todayQueues.length}</div>
                  <div class="kpi-note">${countDone} kunjungan selesai</div>
                </div>
                <div class="kpi-icon"><i data-lucide="clipboard-list"></i></div>
              </div>
              <div class="kpi-card">
                <div>
                  <div class="kpi-label">Menunggu Panggilan</div>
                  <div class="kpi-value">${countWait}</div>
                  <div class="kpi-note">Di ruang tunggu klinik</div>
                </div>
                <div class="kpi-icon"><i data-lucide="clock"></i></div>
              </div>
              <div class="kpi-card">
                <div>
                  <div class="kpi-label">Sedang Diperiksa</div>
                  <div class="kpi-value">${countExam}</div>
                  <div class="kpi-note">Di ruang praktik dokter</div>
                </div>
                <div class="kpi-icon"><i data-lucide="stethoscope"></i></div>
              </div>
              <div class="kpi-card">
                <div>
                  <div class="kpi-label">Total Pasien Terdaftar</div>
                  <div class="kpi-value">${data.patients.length}</div>
                  <div class="kpi-note">Master rekam medis</div>
                </div>
                <div class="kpi-icon"><i data-lucide="users"></i></div>
              </div>
            </div>

            ${contentHtml}
          </main>
        </div>
      </div>
    `;
    S.refreshIcons();
  }

  function renderQueuesTab(todayQueues) {
    const data = S.getData();
    const filtered = todayQueues.filter((q) => {
      if (pageState.filterStatus !== 'ALL' && q.status !== pageState.filterStatus) return false;
      if (pageState.filterDoctor !== 'ALL' && Number(q.id_dokter) !== Number(pageState.filterDoctor)) return false;
      return true;
    });

    return `
      <div class="toolbar">
        <div class="toolbar-group">
          <select class="form-control form-control-sm" id="filter-status" style="width: auto;">
            <option value="ALL" ${pageState.filterStatus === 'ALL' ? 'selected' : ''}>Semua Status</option>
            <option value="Menunggu" ${pageState.filterStatus === 'Menunggu' ? 'selected' : ''}>Menunggu</option>
            <option value="Diperiksa" ${pageState.filterStatus === 'Diperiksa' ? 'selected' : ''}>Diperiksa</option>
            <option value="Selesai" ${pageState.filterStatus === 'Selesai' ? 'selected' : ''}>Selesai</option>
            <option value="Dibatalkan" ${pageState.filterStatus === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
          </select>
          <select class="form-control form-control-sm" id="filter-doctor" style="width: auto;">
            <option value="ALL" ${pageState.filterDoctor === 'ALL' ? 'selected' : ''}>Semua Dokter / Poli</option>
            ${data.doctors.map((d) => `
              <option value="${d.id_dokter}" ${String(pageState.filterDoctor) === String(d.id_dokter) ? 'selected' : ''}>
                ${S.esc(d.nama_dokter)} (${S.esc(d.poli)})
              </option>
            `).join('')}
          </select>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>No. Antrean</th>
              <th>No. RM</th>
              <th>Nama Pasien</th>
              <th>Dokter &amp; Poli</th>
              <th>Sumber</th>
              <th>Keluhan Awal</th>
              <th>Status</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0
              ? `<tr><td colspan="8">${S.emptyStateHtml('inbox', 'Tidak Ada Antrean', 'Tidak ada antrean yang cocok dengan filter saat ini.')}</td></tr>`
              : filtered.map((q) => {
                  const p = S.getPatient(q.id_pasien);
                  const d = S.getDoctor(q.id_dokter);
                  return `
                    <tr>
                      <td class="mono" style="font-weight: 600;">${S.esc(q.nomor_antrean)}</td>
                      <td class="mono">${S.esc(p ? p.no_rm : '-')}</td>
                      <td>
                        <div style="font-weight: 500;">${S.esc(p ? p.nama_lengkap : '-')}</div>
                        <div class="mono" style="font-size: 11.5px; color: var(--text-muted);">${S.esc(p ? p.no_hp : '')}</div>
                      </td>
                      <td>
                        <div>${S.esc(d ? d.nama_dokter : '-')}</div>
                        <div style="font-size: 11.5px; color: var(--text-muted);">${S.esc(d ? d.poli : '')}</div>
                      </td>
                      <td><span class="badge ${q.sumber_daftar === 'Mandiri' ? 'badge-teal' : ''}">${S.esc(q.sumber_daftar)}</span></td>
                      <td style="max-width: 220px;">${S.esc(q.keluhan_awal)}</td>
                      <td>${S.statusPill(q.status)}</td>
                      <td style="text-align: right; white-space: nowrap;">
                        ${q.status === 'Menunggu' ? `
                          <button type="button" class="btn btn-sm" data-q-status="${q.id_antrean}" data-next="Diperiksa">Panggil</button>
                          <button type="button" class="btn btn-sm btn-ghost" data-q-status="${q.id_antrean}" data-next="Dibatalkan">Batalkan</button>
                        ` : q.status === 'Dibatalkan' ? `
                          <button type="button" class="btn btn-sm" data-q-status="${q.id_antrean}" data-next="Menunggu">Pulihkan</button>
                        ` : `<span class="form-hint">-</span>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPatientsTab(patients) {
    const term = pageState.patientSearch.trim().toLowerCase();
    const filtered = patients.filter((p) => {
      if (!term) return true;
      return (
        p.no_rm.toLowerCase().includes(term) ||
        p.nik.toLowerCase().includes(term) ||
        p.nama_lengkap.toLowerCase().includes(term) ||
        p.no_hp.toLowerCase().includes(term)
      );
    });

    return `
      <div class="toolbar">
        <div class="toolbar-group" style="flex: 1; max-width: 420px;">
          <input type="text" class="form-control form-control-sm" id="patient-search" placeholder="Cari No. RM, NIK, Nama, atau No. HP..." value="${S.esc(pageState.patientSearch)}" />
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>No. RM</th>
              <th>NIK</th>
              <th>Nama Lengkap</th>
              <th>Tgl Lahir / Usia</th>
              <th>No. HP</th>
              <th>Alamat</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0
              ? `<tr><td colspan="7">${S.emptyStateHtml('users', 'Pasien Tidak Ditemukan', 'Ubah kata kunci pencarian atau daftarkan pasien baru walk-in.')}</td></tr>`
              : filtered.map((p) => `
                  <tr>
                    <td class="mono" style="font-weight: 600;">${S.esc(p.no_rm)}</td>
                    <td class="mono">${S.esc(p.nik)}</td>
                    <td style="font-weight: 500;">${S.esc(p.nama_lengkap)}</td>
                    <td>${S.formatDateId(p.tanggal_lahir)} (${S.calcAge(p.tanggal_lahir)})</td>
                    <td class="mono">${S.esc(p.no_hp)}</td>
                    <td style="max-width: 240px;">${S.esc(p.alamat)}</td>
                    <td style="text-align: right;">
                      <button type="button" class="btn btn-sm" data-queue-for-patient="${p.id_pasien}">
                        <i data-lucide="plus"></i> Buat Antrean
                      </button>
                    </td>
                  </tr>
                `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderSchedulesTab(schedules, todayDay) {
    return `
      <div class="toolbar">
        <div class="toolbar-group">
          <span class="form-hint">Hari ini: <strong>${S.esc(todayDay)}</strong>. Jadwal berstatus Tersedia pada hari ini tampil di Portal Pasien Mandiri.</span>
        </div>
        <div class="toolbar-group">
          <button type="button" class="btn btn-sm btn-primary" id="btn-add-schedule">
            <i data-lucide="plus"></i> Tambah Jadwal
          </button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Dokter</th>
              <th>Poli / Spesialisasi</th>
              <th>Hari Praktik</th>
              <th>Jam Praktik</th>
              <th class="num">Kuota</th>
              <th>Status</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${schedules.map((s) => {
              const d = S.getDoctor(s.id_dokter);
              return `
                <tr>
                  <td style="font-weight: 500;">${S.esc(d ? d.nama_dokter : '-')}</td>
                  <td>${S.esc(d ? d.poli : '-')}</td>
                  <td>${S.esc(s.hari_praktik)} ${s.hari_praktik === todayDay ? '<span class="badge badge-teal">Hari Ini</span>' : ''}</td>
                  <td class="mono">${S.esc(s.jam_mulai)} - ${S.esc(s.jam_selesai)}</td>
                  <td class="num">${S.esc(s.kuota_harian)}</td>
                  <td>${S.statusPill(s.status_jadwal)}</td>
                  <td style="text-align: right; white-space: nowrap;">
                    <button type="button" class="btn btn-sm" data-edit-schedule="${s.id_jadwal}">Edit</button>
                    ${s.status_jadwal === 'Tersedia'
                      ? `<button type="button" class="btn btn-sm" data-toggle-schedule="${s.id_jadwal}" data-next="Libur">Set Libur</button>`
                      : `<button type="button" class="btn btn-sm" data-toggle-schedule="${s.id_jadwal}" data-next="Tersedia">Aktifkan</button>`
                    }
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function openWalkinPatientModal() {
    const todaySchedules = S.getTodaySchedules().filter((s) => s.status_jadwal === 'Tersedia');
    S.openModal(
      'Daftarkan Pasien Baru (Walk-in)',
      `
        <form id="form-walkin-patient">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label" for="w-nik">NIK (16 Digit)</label>
              <input type="text" id="w-nik" class="form-control mono" maxlength="16" pattern="[0-9]{16}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="w-nama">Nama Lengkap</label>
              <input type="text" id="w-nama" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="w-tgl">Tanggal Lahir</label>
              <input type="date" id="w-tgl" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="w-hp">No. HP</label>
              <input type="text" id="w-hp" class="form-control mono" required />
            </div>
            <div class="form-group full">
              <label class="form-label" for="w-alamat">Alamat</label>
              <textarea id="w-alamat" class="form-control" rows="2" required></textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="w-jadwal">Langsung Ambil Antrean Hari Ini</label>
              <select id="w-jadwal" class="form-control">
                <option value="">-- Hanya simpan data pasien --</option>
                ${todaySchedules.map((s) => {
                  const d = S.getDoctor(s.id_dokter);
                  return `<option value="${s.id_jadwal}">${S.esc(d ? `${d.nama_dokter} (${d.poli})` : '')} ${S.esc(s.jam_mulai)}-${S.esc(s.jam_selesai)}</option>`;
                }).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="w-keluhan">Keluhan Awal</label>
              <input type="text" id="w-keluhan" class="form-control" placeholder="Jika langsung masuk antrean" />
            </div>
          </div>
        </form>
      `,
      `
        <button type="button" class="btn" data-close-modal="1">Batal</button>
        <button type="submit" form="form-walkin-patient" class="btn btn-primary">Simpan Pasien Walk-in</button>
      `
    );
  }

  function openWalkinQueueModal(preselectedPatientId = null) {
    const data = S.getData();
    const todaySchedules = S.getTodaySchedules().filter((s) => s.status_jadwal === 'Tersedia');
    S.openModal(
      'Buat Antrean Walk-in (Pasien Terdaftar)',
      `
        <form id="form-walkin-queue">
          <div class="form-grid">
            <div class="form-group full">
              <label class="form-label" for="wq-pasien">Pilih Pasien</label>
              <select id="wq-pasien" class="form-control" required>
                <option value="">-- Pilih Pasien --</option>
                ${data.patients.map((p) => `
                  <option value="${p.id_pasien}" ${Number(preselectedPatientId) === Number(p.id_pasien) ? 'selected' : ''}>
                    ${S.esc(p.no_rm)} - ${S.esc(p.nama_lengkap)} (${S.esc(p.nik)})
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-group full">
              <label class="form-label" for="wq-jadwal">Jadwal Dokter Tersedia Hari Ini (${S.esc(S.getTodayDay())})</label>
              <select id="wq-jadwal" class="form-control" required>
                <option value="">-- Pilih Jadwal Dokter --</option>
                ${todaySchedules.map((s) => {
                  const d = S.getDoctor(s.id_dokter);
                  return `<option value="${s.id_jadwal}">${S.esc(d ? `${d.nama_dokter} (${d.poli})` : '')} · ${S.esc(s.jam_mulai)}-${S.esc(s.jam_selesai)}</option>`;
                }).join('')}
              </select>
            </div>
            <div class="form-group full">
              <label class="form-label" for="wq-keluhan">Keluhan Awal</label>
              <input type="text" id="wq-keluhan" class="form-control" placeholder="Contoh: Demam dan batuk sejak kemarin" />
            </div>
          </div>
        </form>
      `,
      `
        <button type="button" class="btn" data-close-modal="1">Batal</button>
        <button type="submit" form="form-walkin-queue" class="btn btn-primary">Terbitkan Antrean Walk-in</button>
      `
    );
  }

  function openScheduleModal(scheduleId = null) {
    const data = S.getData();
    const sch = scheduleId ? S.getSchedule(scheduleId) : null;
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    S.openModal(
      sch ? 'Edit Jadwal Praktik Dokter' : 'Tambah Jadwal Praktik Dokter',
      `
        <form id="form-schedule" data-schedule-id="${sch ? sch.id_jadwal : ''}">
          <div class="form-grid">
            <div class="form-group full">
              <label class="form-label" for="sch-dokter">Dokter</label>
              <select id="sch-dokter" class="form-control" required>
                ${data.doctors.map((d) => `
                  <option value="${d.id_dokter}" ${sch && Number(sch.id_dokter) === Number(d.id_dokter) ? 'selected' : ''}>
                    ${S.esc(d.nama_dokter)} (${S.esc(d.poli)})
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="sch-hari">Hari Praktik</label>
              <select id="sch-hari" class="form-control" required>
                ${days.map((day) => `
                  <option value="${day}" ${(sch ? sch.hari_praktik : S.getTodayDay()) === day ? 'selected' : ''}>${day}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="sch-kuota">Kuota Harian</label>
              <input type="number" id="sch-kuota" class="form-control mono" min="1" value="${sch ? sch.kuota_harian : 20}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="sch-mulai">Jam Mulai</label>
              <input type="time" id="sch-mulai" class="form-control mono" value="${sch ? sch.jam_mulai : '08:00'}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="sch-selesai">Jam Selesai</label>
              <input type="time" id="sch-selesai" class="form-control mono" value="${sch ? sch.jam_selesai : '14:00'}" required />
            </div>
            <div class="form-group full">
              <label class="form-label" for="sch-status">Status Jadwal</label>
              <select id="sch-status" class="form-control">
                ${['Tersedia', 'Libur', 'Penuh'].map((st) => `
                  <option value="${st}" ${(sch ? sch.status_jadwal : 'Tersedia') === st ? 'selected' : ''}>${st}</option>
                `).join('')}
              </select>
            </div>
          </div>
        </form>
      `,
      `
        <button type="button" class="btn" data-close-modal="1">Batal</button>
        <button type="submit" form="form-schedule" class="btn btn-primary">Simpan Jadwal</button>
      `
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

      const tabBtn = target.closest('[data-admin-tab]');
      if (tabBtn) {
        pageState.tab = tabBtn.getAttribute('data-admin-tab');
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
          S.toast(res.message);
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      if (target.closest('#btn-walkin-new')) {
        openWalkinPatientModal();
        return;
      }

      if (target.closest('#btn-walkin-existing')) {
        openWalkinQueueModal(null);
        return;
      }

      const queueForBtn = target.closest('[data-queue-for-patient]');
      if (queueForBtn) {
        openWalkinQueueModal(Number(queueForBtn.getAttribute('data-queue-for-patient')));
        return;
      }

      const statusBtn = target.closest('[data-q-status]');
      if (statusBtn) {
        try {
          const res = await S.updateQueueStatus(
            Number(statusBtn.getAttribute('data-q-status')),
            statusBtn.getAttribute('data-next')
          );
          S.toast(res.message);
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      if (target.closest('#btn-add-schedule')) {
        openScheduleModal(null);
        return;
      }

      const editSched = target.closest('[data-edit-schedule]');
      if (editSched) {
        openScheduleModal(Number(editSched.getAttribute('data-edit-schedule')));
        return;
      }

      const toggleSched = target.closest('[data-toggle-schedule]');
      if (toggleSched) {
        try {
          const res = await S.toggleSchedule(
            Number(toggleSched.getAttribute('data-toggle-schedule')),
            toggleSched.getAttribute('data-next')
          );
          S.toast(res.message);
        } catch (err) {
          S.toast(err.message, true);
        }
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.id === 'filter-status') {
        pageState.filterStatus = t.value;
        render();
      } else if (t.id === 'filter-doctor') {
        pageState.filterDoctor = t.value;
        render();
      }
    });

    document.addEventListener('input', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.id === 'patient-search') {
        pageState.patientSearch = t.value;
        const pos = t.selectionStart;
        render();
        const el = document.getElementById('patient-search');
        if (el) {
          el.focus();
          el.setSelectionRange(pos, pos);
        }
      }
    });

    document.addEventListener('submit', async (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      e.preventDefault();

      try {
        if (form.id === 'form-walkin-patient') {
          const regRes = await S.registerPatient({
            nik: document.getElementById('w-nik').value.trim(),
            nama_lengkap: document.getElementById('w-nama').value.trim(),
            tanggal_lahir: document.getElementById('w-tgl').value,
            no_hp: document.getElementById('w-hp').value.trim(),
            alamat: document.getElementById('w-alamat').value.trim(),
          });
          const idJadwal = document.getElementById('w-jadwal').value;
          if (idJadwal) {
            const qRes = await S.createQueue({
              id_pasien: regRes.patient.id_pasien,
              id_jadwal: Number(idJadwal),
              sumber_daftar: 'Walk-in',
              keluhan_awal: document.getElementById('w-keluhan').value.trim(),
            });
            S.toast(`${regRes.patient.no_rm} terdaftar & antrean ${qRes.queue.nomor_antrean} diterbitkan.`);
          } else {
            S.toast(regRes.message);
          }
          S.closeModal();
        } else if (form.id === 'form-walkin-queue') {
          const res = await S.createQueue({
            id_pasien: Number(document.getElementById('wq-pasien').value),
            id_jadwal: Number(document.getElementById('wq-jadwal').value),
            sumber_daftar: 'Walk-in',
            keluhan_awal: document.getElementById('wq-keluhan').value.trim(),
          });
          S.toast(res.message);
          S.closeModal();
        } else if (form.id === 'form-schedule') {
          const res = await S.saveSchedule({
            id_jadwal: Number(form.getAttribute('data-schedule-id')) || 0,
            id_dokter: Number(document.getElementById('sch-dokter').value),
            hari_praktik: document.getElementById('sch-hari').value,
            kuota_harian: Number(document.getElementById('sch-kuota').value),
            jam_mulai: document.getElementById('sch-mulai').value,
            jam_selesai: document.getElementById('sch-selesai').value,
            status_jadwal: document.getElementById('sch-status').value,
          });
          S.toast(res.message);
          S.closeModal();
        }
      } catch (err) {
        S.toast(err.message, true);
      }
    });

    S.init(render);
  });
})();
