(() => {
  'use strict';

  const S = window.ClinicStore;
  const pageState = {
    tab: 'pending', // 'pending' | 'history'
    activeTxId: null,
    draft: {
      biaya_tambahan: 0,
      jenis_jaminan: 'Umum', // 'Umum' | 'BPJS' | 'KIS'
      potongan_jaminan: 0,
      status_bayar: 'Lunas', // 'Lunas' | 'Belum Lunas'
      catatan_kasir: '',
      metode_pembayaran: 'Tunai',
      jumlah_dibayar: 0,
    },
    mobileSidebarOpen: false,
  };

  function calcTotals(trx) {
    const extra = Number(pageState.draft.biaya_tambahan) || 0;
    const subtotal = Number(trx.rincian_biaya_jasa) + Number(trx.rincian_biaya_obat) + extra;
    const rawPotongan = Number(pageState.draft.potongan_jaminan) || 0;
    const potongan = pageState.draft.jenis_jaminan === 'Umum' ? 0 : Math.min(subtotal, Math.max(0, rawPotongan));
    const grandTotal = Math.max(0, subtotal - potongan);
    const paid = pageState.draft.status_bayar === 'Belum Lunas'
      ? (Number(pageState.draft.jumlah_dibayar) || 0)
      : (pageState.draft.metode_pembayaran === 'Tunai' ? (Number(pageState.draft.jumlah_dibayar) || 0) : grandTotal);
    const change = pageState.draft.status_bayar === 'Lunas' ? Math.max(0, paid - grandTotal) : 0;
    return { extra, subtotal, potongan, grandTotal, paid, change };
  }

  function selectTx(txId) {
    const data = S.getData();
    const trx = data ? data.transactions.find((t) => Number(t.id_transaksi) === Number(txId)) : null;
    pageState.activeTxId = txId;
    if (trx) {
      const subtotal = Number(trx.rincian_biaya_jasa) + Number(trx.rincian_biaya_obat) + Number(trx.biaya_tambahan || 0);
      const jenis = trx.jenis_jaminan || 'Umum';
      const potongan = Number(trx.potongan_jaminan || 0);
      const grandTotal = Math.max(0, subtotal - potongan);
      pageState.draft = {
        biaya_tambahan: Number(trx.biaya_tambahan || 0),
        jenis_jaminan: jenis,
        potongan_jaminan: potongan,
        status_bayar: trx.status_bayar || 'Lunas',
        catatan_kasir: trx.catatan_kasir || '',
        metode_pembayaran: trx.metode_pembayaran || 'Tunai',
        jumlah_dibayar: Number(trx.jumlah_dibayar || grandTotal),
      };
    }
  }

  function updateTotalsOnly() {
    const data = S.getData();
    if (!data) return;
    const trx = data.transactions.find((t) => Number(t.id_transaksi) === Number(pageState.activeTxId));
    if (!trx) return;
    const { potongan, grandTotal, change } = calcTotals(trx);

    const discEl = document.getElementById('cashier-discount-display');
    if (discEl) discEl.textContent = `- ${S.formatRupiah(potongan)}`;
    const totalEl = document.getElementById('cashier-grand-total');
    if (totalEl) totalEl.textContent = S.formatRupiah(grandTotal);
    const changeEl = document.getElementById('cashier-change-display');
    if (changeEl) changeEl.textContent = S.formatRupiah(change);
  }

  function render() {
    const data = S.getData();
    const root = document.getElementById('kasir-root');
    if (!data || !root) return;

    const today = S.getTodayStr();
    const pendingList = data.transactions.filter((t) => t.status_bayar === 'Belum Lunas');
    const paidList = data.transactions.filter((t) => t.status_bayar === 'Lunas');
    const totalPendingNominal = pendingList.reduce((sum, t) => sum + Number(t.total_bayar || 0), 0);
    const totalRevenue = paidList.reduce((sum, t) => sum + Number(t.total_bayar || 0), 0);

    if (!pageState.activeTxId && pendingList.length > 0) {
      selectTx(pendingList[0].id_transaksi);
    }

    const navItems = [
      { id: 'pending', label: 'Tagihan Pembayaran', icon: 'receipt', count: pendingList.length },
      { id: 'history', label: 'Riwayat & Kuitansi', icon: 'file-text', count: data.transactions.length },
    ];

    const pageTitle = pageState.tab === 'pending' ? 'Tagihan & Pembayaran Kasir' : 'Riwayat Transaksi & Kuitansi';
    const pageSub = pageState.tab === 'pending'
      ? 'Tagihan pasien yang telah selesai diperiksa dokter otomatis masuk untuk diproses.'
      : 'Daftar seluruh transaksi klinik beserta pratinjau cetak kuitansi resmi.';

    let contentHtml = '';
    if (pageState.tab === 'history') {
      contentHtml = renderHistoryTab(data.transactions);
    } else {
      const activeTx = pendingList.find((t) => Number(t.id_transaksi) === Number(pageState.activeTxId)) || null;
      contentHtml = `
        <div class="split-grid">
          <div class="panel">
            <div class="panel-header">
              <div>
                <h2 class="panel-title">Daftar Tagihan Belum Lunas</h2>
                <div class="panel-subtitle">Pilih pasien untuk menghitung rincian dan memproses pembayaran</div>
              </div>
              <span class="badge">${pendingList.length} Tagihan</span>
            </div>
            <div class="table-wrap flush">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>No. Transaksi</th>
                    <th>Pasien</th>
                    <th class="num">Total Tagihan</th>
                    <th style="text-align: right;">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${pendingList.length === 0
          ? `<tr><td colspan="4">${S.emptyStateHtml('check-circle-2', 'Semua Tagihan Lunas', 'Tidak ada tagihan pasien yang menunggu pembayaran saat ini.')}</td></tr>`
          : pendingList.map((trx) => {
            const p = S.getPatient(trx.id_pasien);
            const rm = data.medical_records.find((r) => Number(r.id_rekam_medis) === Number(trx.id_rekam_medis));
            const d = rm ? S.getDoctor(rm.id_dokter) : null;
            const selected = Number(pageState.activeTxId) === Number(trx.id_transaksi);
            return `
                          <tr class="${selected ? 'row-selected' : ''}">
                            <td class="mono" style="font-weight: 600;">${S.esc(trx.no_transaksi)}</td>
                            <td>
                              <div style="font-weight: 500;">${S.esc(p ? p.nama_lengkap : '-')}</div>
                              <div style="font-size: 11.5px; color: var(--text-muted);">${S.esc(p ? p.no_rm : '')} · ${S.esc(d ? d.nama_dokter : '')}</div>
                            </td>
                            <td class="num" style="font-weight: 600;">${S.formatRupiah(trx.total_bayar)}</td>
                            <td style="text-align: right;">
                              <button type="button" class="btn btn-sm ${selected ? 'btn-primary' : ''}" data-select-tx="${trx.id_transaksi}">
                                Proses
                              </button>
                            </td>
                          </tr>
                        `;
          }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            ${renderCheckoutPanel(activeTx)}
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
                  <div class="brand-sub">Modul Kasir &amp; Tagihan</div>
                </div>
              </a>
            </div>
            <div class="nav-section">
              <div class="nav-label">Menu Kasir</div>
              ${navItems.map((item) => `
                <button type="button" class="nav-item ${pageState.tab === item.id ? 'active' : ''}" data-kasir-tab="${item.id}">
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
              ${S.renderRoleSwitcherLinks('kasir')}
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
                <span>Kasir</span>
                <span>/</span>
                <strong>${S.esc(pageTitle)}</strong>
              </div>
            </div>
            <div class="topbar-actions">
              <span class="badge">${S.esc(S.getTodayDay())}, ${S.formatDateId(today)}</span>
              <button type="button" class="btn btn-sm" id="btn-sync-now"><i data-lucide="refresh-cw"></i> Sync</button>
            </div>
          </header>

          <main class="workspace">
            <div class="page-header">
              <div>
                <h1 class="page-title">${S.esc(pageTitle)}</h1>
                <p class="page-subtitle">${S.esc(pageSub)}</p>
              </div>
              <div class="page-actions">
                ${pageState.tab === 'pending'
        ? `<button type="button" class="btn btn-sm" data-kasir-tab="history"><i data-lucide="printer"></i> Lihat Riwayat &amp; Kuitansi</button>`
        : `<button type="button" class="btn btn-sm btn-primary" data-kasir-tab="pending"><i data-lucide="receipt"></i> Tagihan Menunggu (${pendingList.length})</button>`
      }
              </div>
            </div>

            <div class="kpi-grid cols-3">
              <div class="kpi-card highlight">
                <div>
                  <div class="kpi-label">Menunggu Pembayaran</div>
                  <div class="kpi-value">${pendingList.length}</div>
                  <div class="kpi-note">Total estimasi ${S.formatRupiah(totalPendingNominal)}</div>
                </div>
                <div class="kpi-icon"><i data-lucide="clock"></i></div>
              </div>
              <div class="kpi-card">
                <div>
                  <div class="kpi-label">Transaksi Lunas</div>
                  <div class="kpi-value">${paidList.length}</div>
                  <div class="kpi-note">Kuitansi siap dicetak ulang</div>
                </div>
                <div class="kpi-icon"><i data-lucide="check-circle-2"></i></div>
              </div>
              <div class="kpi-card">
                <div>
                  <div class="kpi-label">Akumulasi Pendapatan Lunas</div>
                  <div class="kpi-value mono" style="font-size: 19px;">${S.formatRupiah(totalRevenue)}</div>
                  <div class="kpi-note">Tunai, QRIS, Transfer &amp; Debit</div>
                </div>
                <div class="kpi-icon"><i data-lucide="wallet"></i></div>
              </div>
            </div>

            ${contentHtml}
          </main>
        </div>
      </div>
    `;
    S.refreshIcons();
  }

  function renderCheckoutPanel(trx) {
    const data = S.getData();
    if (!trx) {
      return `
        <div class="panel">
          <div class="panel-header"><h2 class="panel-title">Rincian &amp; Proses Pembayaran</h2></div>
          <div class="panel-body">
            ${S.emptyStateHtml('receipt', 'Tidak Ada Tagihan Dipilih', 'Pilih salah satu tagihan di sebelah kiri untuk memproses pembayaran dan mencetak kuitansi.')}
          </div>
        </div>
      `;
    }

    const p = S.getPatient(trx.id_pasien);
    const rm = data.medical_records.find((r) => Number(r.id_rekam_medis) === Number(trx.id_rekam_medis));
    const d = rm ? S.getDoctor(rm.id_dokter) : null;
    const resep = rm && Array.isArray(rm.resep_obat) ? rm.resep_obat : [];

    const { extra, subtotal, potongan, grandTotal, paid, change } = calcTotals(trx);
    const hasJaminan = pageState.draft.jenis_jaminan !== 'Umum';

    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Pembayaran — <span class="mono">${S.esc(trx.no_transaksi)}</span></h2>
            <div class="panel-subtitle">${S.esc(p ? p.nama_lengkap : '-')} (${S.esc(p ? p.no_rm : '-')}) · ${S.esc(d ? d.nama_dokter : '-')}</div>
          </div>
          ${S.statusPill(trx.status_bayar)}
        </div>
        <div class="panel-body">
          <div class="table-wrap" style="margin-bottom: 14px;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Rincian Item</th>
                  <th class="num">Qty</th>
                  <th class="num">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div style="font-weight: 500;">Jasa Pemeriksaan &amp; Tindakan</div>
                    <div style="font-size: 11.5px; color: var(--text-muted);">${S.esc(rm ? rm.tindakan : '-')}</div>
                  </td>
                  <td class="num">1</td>
                  <td class="num">${S.formatRupiah(trx.rincian_biaya_jasa)}</td>
                </tr>
                ${resep.map((o) => `
                  <tr>
                    <td>
                      <div>${S.esc(o.nama_obat)}</div>
                      <div style="font-size: 11.5px; color: var(--text-muted);">${S.esc(o.dosis)} (@ ${S.formatRupiah(o.harga_satuan)})</div>
                    </td>
                    <td class="num">${S.esc(o.jumlah)}</td>
                    <td class="num">${S.formatRupiah(Number(o.jumlah) * Number(o.harga_satuan))}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <form id="form-cashier-pay">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="cashier-extra">Biaya Administrasi / Tambahan (Rp)</label>
                <input type="number" id="cashier-extra" class="form-control mono" min="0" step="1000" value="${extra}" />
              </div>

              <div class="form-group">
                <label class="form-label" for="cashier-status">Status Pembayaran</label>
                <select id="cashier-status" class="form-control" style="font-weight: 600;">
                  <option value="Lunas" ${pageState.draft.status_bayar === 'Lunas' ? 'selected' : ''}>Lunas</option>
                  <option value="Belum Lunas" ${pageState.draft.status_bayar === 'Belum Lunas' ? 'selected' : ''}>Belum Lunas</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="cashier-jaminan">Opsi Potongan / Jaminan</label>
                <select id="cashier-jaminan" class="form-control">
                  <option value="Umum" ${pageState.draft.jenis_jaminan === 'Umum' ? 'selected' : ''}>Tanpa Potongan (Umum)</option>
                  <option value="BPJS" ${pageState.draft.jenis_jaminan === 'BPJS' ? 'selected' : ''}>Potongan BPJS Kesehatan</option>
                  <option value="KIS" ${pageState.draft.jenis_jaminan === 'KIS' ? 'selected' : ''}>Potongan Kartu Indonesia Sehat (KIS)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="cashier-potongan">Nominal Potongan ${hasJaminan ? S.esc(pageState.draft.jenis_jaminan) : ''} (Rp)</label>
                <input
                  type="number"
                  id="cashier-potongan"
                  class="form-control mono"
                  min="0"
                  max="${subtotal}"
                  step="1000"
                  value="${potongan}"
                  ${!hasJaminan ? 'disabled' : ''}
                />
              </div>

              <div class="form-group">
                <label class="form-label" for="cashier-method">Metode Pembayaran</label>
                <select id="cashier-method" class="form-control">
                  ${['Tunai', 'QRIS', 'Transfer', 'Debit', 'Gratis / Jaminan'].map((m) => `
                    <option value="${m}" ${pageState.draft.metode_pembayaran === m ? 'selected' : ''}>${m}</option>
                  `).join('')}
                </select>
              </div>

              ${pageState.draft.metode_pembayaran === 'Tunai' ? `
                <div class="form-group">
                  <label class="form-label" for="cashier-paid">Jumlah Uang Diterima (Rp)</label>
                  <input type="number" id="cashier-paid" class="form-control mono" min="0" step="1000" value="${paid}" ${pageState.draft.status_bayar === 'Lunas' ? 'required' : ''} />
                </div>
                <div class="form-group full">
                  <label class="form-label">Kembalian</label>
                  <div class="form-control mono" id="cashier-change-display" style="background: var(--bg-subtle); font-weight: 600;">
                    ${S.formatRupiah(change)}
                  </div>
                </div>
              ` : ''}

              <div class="form-group full">
                <label class="form-label" for="cashier-note">Catatan Kasir</label>
                <input
                  type="text"
                  id="cashier-note"
                  class="form-control"
                  value="${S.esc(pageState.draft.catatan_kasir)}"
                  placeholder="Contoh: Lunas dengan potongan BPJS / KIS, atau catatan tunggakan"
                />
              </div>
            </div>

            <div style="margin-top: 12px; padding: 12px; background: var(--accent-soft); border: 1px solid var(--accent-border); border-radius: var(--radius-sm);">
              ${hasJaminan ? `
                <div style="display: flex; justify-content: space-between; font-size: 12.5px; color: var(--text-secondary); margin-bottom: 4px;">
                  <span>Potongan ${S.esc(pageState.draft.jenis_jaminan)}:</span>
                  <span class="mono" id="cashier-discount-display" style="font-weight: 600; color: #0f766e;">- ${S.formatRupiah(potongan)}</span>
                </div>
              ` : ''}
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: 600; color: var(--text-primary);">Total Akhir Tagihan (${S.esc(pageState.draft.status_bayar)})</span>
                <span class="mono" id="cashier-grand-total" style="font-size: 18px; font-weight: 700; color: var(--accent);">${S.formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <div style="margin-top: 14px; display: flex; justify-content: flex-end;">
              <button type="submit" class="btn btn-primary">
                <i data-lucide="check"></i>
                ${pageState.draft.status_bayar === 'Lunas' ? 'Konfirmasi Lunas & Cetak Kuitansi' : 'Simpan Status Belum Lunas'}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderHistoryTab(transactions) {
    const sorted = [...transactions].sort((a, b) => Number(b.id_transaksi) - Number(a.id_transaksi));
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>No. Transaksi</th>
              <th>No. RM</th>
              <th>Nama Pasien</th>
              <th class="num">Subtotal</th>
              <th>Jaminan / Potongan</th>
              <th class="num">Total Bayar</th>
              <th>Status</th>
              <th style="text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.length === 0
        ? `<tr><td colspan="8">${S.emptyStateHtml('receipt', 'Belum Ada Transaksi', 'Belum ada riwayat transaksi pembayaran yang tercatat.')}</td></tr>`
        : sorted.map((trx) => {
          const p = S.getPatient(trx.id_pasien);
          const subtotal = Number(trx.rincian_biaya_jasa) + Number(trx.rincian_biaya_obat) + Number(trx.biaya_tambahan || 0);
          const jaminan = trx.jenis_jaminan && trx.jenis_jaminan !== 'Umum'
            ? `${trx.jenis_jaminan} (-${S.formatRupiah(trx.potongan_jaminan || 0)})`
            : 'Umum';
          return `
                    <tr>
                      <td class="mono" style="font-weight: 600;">${S.esc(trx.no_transaksi)}</td>
                      <td class="mono">${S.esc(p ? p.no_rm : '-')}</td>
                      <td style="font-weight: 500;">${S.esc(p ? p.nama_lengkap : '-')}</td>
                      <td class="num">${S.formatRupiah(subtotal)}</td>
                      <td>${S.esc(jaminan)}</td>
                      <td class="num" style="font-weight: 600;">${S.formatRupiah(trx.total_bayar)}</td>
                      <td>${S.statusPill(trx.status_bayar)}</td>
                      <td style="text-align: right;">
                        ${trx.status_bayar === 'Lunas'
              ? `<button type="button" class="btn btn-sm" data-open-receipt="${trx.id_transaksi}"><i data-lucide="printer"></i> Kuitansi</button>`
              : `<button type="button" class="btn btn-sm btn-primary" data-select-tx="${trx.id_transaksi}">Bayar</button>`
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

  function buildReceiptHtml(trx) {
    const data = S.getData();
    const p = S.getPatient(trx.id_pasien);
    const rm = data.medical_records.find((r) => Number(r.id_rekam_medis) === Number(trx.id_rekam_medis));
    const d = rm ? S.getDoctor(rm.id_dokter) : null;
    const resep = rm && Array.isArray(rm.resep_obat) ? rm.resep_obat : [];

    return `
      <div class="receipt-sheet">
        <div class="receipt-header">
          <div>
            <div class="receipt-clinic-name">${S.esc(data.meta.clinic_name)}</div>
            <div class="receipt-clinic-meta">${S.esc(data.meta.clinic_address)}</div>
            <div class="receipt-clinic-meta">Telp: ${S.esc(data.meta.clinic_phone)}</div>
          </div>
          <div class="receipt-doc-title">
            <h4>Kuitansi Pembayaran</h4>
            <div class="mono" style="font-size: 12px; margin-top: 3px;">${S.esc(trx.no_transaksi)}</div>
          </div>
        </div>

        <div class="kv-grid" style="margin-bottom: 14px;">
          <div>
            <div class="kv-item-label">Pasien</div>
            <div class="kv-item-val">${S.esc(p ? p.nama_lengkap : '-')}</div>
          </div>
          <div>
            <div class="kv-item-label">No. Rekam Medis</div>
            <div class="kv-item-val mono">${S.esc(p ? p.no_rm : '-')}</div>
          </div>
          <div>
            <div class="kv-item-label">Dokter Pemeriksa</div>
            <div class="kv-item-val">${S.esc(d ? `${d.nama_dokter} (${d.poli})` : '-')}</div>
          </div>
          <div>
            <div class="kv-item-label">Tanggal Pembayaran</div>
            <div class="kv-item-val">${S.formatDateTimeId(trx.tanggal_bayar)}</div>
          </div>
        </div>

        <table class="data-table" style="border: 1px solid var(--border);">
          <thead>
            <tr>
              <th>Keterangan</th>
              <th class="num">Qty</th>
              <th class="num">Harga</th>
              <th class="num">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Jasa Pemeriksaan &amp; Tindakan (${S.esc(rm ? rm.tindakan : '-')})</td>
              <td class="num">1</td>
              <td class="num">${S.formatRupiah(trx.rincian_biaya_jasa)}</td>
              <td class="num">${S.formatRupiah(trx.rincian_biaya_jasa)}</td>
            </tr>
            ${resep.map((o) => `
              <tr>
                <td>Obat: ${S.esc(o.nama_obat)} (${S.esc(o.dosis)})</td>
                <td class="num">${S.esc(o.jumlah)}</td>
                <td class="num">${S.formatRupiah(o.harga_satuan)}</td>
                <td class="num">${S.formatRupiah(Number(o.jumlah) * Number(o.harga_satuan))}</td>
              </tr>
            `).join('')}
            ${Number(trx.biaya_tambahan) > 0 ? `
              <tr>
                <td>Biaya Administrasi / Tambahan</td>
                <td class="num">1</td>
                <td class="num">${S.formatRupiah(trx.biaya_tambahan)}</td>
                <td class="num">${S.formatRupiah(trx.biaya_tambahan)}</td>
              </tr>
            ` : ''}
            ${Number(trx.potongan_jaminan) > 0 ? `
              <tr>
                <td>Potongan Jaminan (${S.esc(trx.jenis_jaminan || 'BPJS/KIS')})</td>
                <td class="num">1</td>
                <td class="num">- ${S.formatRupiah(trx.potongan_jaminan)}</td>
                <td class="num">- ${S.formatRupiah(trx.potongan_jaminan)}</td>
              </tr>
            ` : ''}
          </tbody>
        </table>

        <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
          <table style="min-width: 260px; font-size: 13px; border-collapse: collapse;">
            <tr>
              <td style="padding: 4px 0; color: var(--text-secondary);">Total Tagihan</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 700;" class="mono">${S.formatRupiah(trx.total_bayar)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: var(--text-secondary);">Metode (${S.esc(trx.metode_pembayaran || 'Tunai')})</td>
              <td style="padding: 4px 0; text-align: right;" class="mono">${S.formatRupiah(trx.jumlah_dibayar)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: var(--text-secondary);">Kembalian</td>
              <td style="padding: 4px 0; text-align: right;" class="mono">${S.formatRupiah(trx.kembalian)}</td>
            </tr>
          </table>
        </div>

        <div class="receipt-footer">
          <div>
            <div>Status: <strong>${S.esc(trx.status_bayar.toUpperCase())}</strong> (${S.esc(trx.jenis_jaminan || 'Umum')})</div>
            ${trx.catatan_kasir ? `<div>Catatan: ${S.esc(trx.catatan_kasir)}</div>` : ''}
            <div style="margin-top: 4px;">Kuitansi ini merupakan bukti pembayaran sah Klinik Sehat Mandiri.</div>
          </div>
          <div style="text-align: center; min-width: 140px;">
            <div>Petugas Kasir</div>
            <div style="height: 36px;"></div>
            <div style="border-top: 1px solid var(--text-primary); padding-top: 3px;">Klinik Sehat Mandiri</div>
          </div>
        </div>
      </div>
    `;
  }

  function openReceiptModal(txId) {
    const trx = S.getData().transactions.find((t) => Number(t.id_transaksi) === Number(txId));
    if (!trx) return;
    const html = buildReceiptHtml(trx);
    document.getElementById('print-root').innerHTML = html;
    S.openModal(
      `Pratinjau Kuitansi — ${trx.no_transaksi}`,
      html,
      `
        <button type="button" class="btn" data-close-modal="1">Tutup</button>
        <button type="button" class="btn btn-primary" id="btn-print-receipt"><i data-lucide="printer"></i> Cetak / Simpan PDF</button>
      `,
      true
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

      const tabBtn = target.closest('[data-kasir-tab]');
      if (tabBtn) {
        pageState.tab = tabBtn.getAttribute('data-kasir-tab');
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
          pageState.activeTxId = null;
          S.toast(res.message);
        } catch (err) {
          S.toast(err.message, true);
        }
        return;
      }

      const selectTxBtn = target.closest('[data-select-tx]');
      if (selectTxBtn) {
        pageState.tab = 'pending';
        selectTx(Number(selectTxBtn.getAttribute('data-select-tx')));
        render();
        return;
      }

      const openReceiptBtn = target.closest('[data-open-receipt]');
      if (openReceiptBtn) {
        openReceiptModal(Number(openReceiptBtn.getAttribute('data-open-receipt')));
        return;
      }

      if (target.closest('#btn-print-receipt')) {
        window.print();
      }
    });

    document.addEventListener('change', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const data = S.getData();
      const trx = data ? data.transactions.find((t) => Number(t.id_transaksi) === Number(pageState.activeTxId)) : null;

      if (target.id === 'cashier-method') {
        pageState.draft.metode_pembayaran = target.value;
        render();
      } else if (target.id === 'cashier-status') {
        pageState.draft.status_bayar = target.value;
        render();
      } else if (target.id === 'cashier-jaminan') {
        pageState.draft.jenis_jaminan = target.value;
        if (trx) {
          const subtotal = Number(trx.rincian_biaya_jasa) + Number(trx.rincian_biaya_obat) + (Number(pageState.draft.biaya_tambahan) || 0);
          if (target.value === 'BPJS' || target.value === 'KIS') {
            pageState.draft.potongan_jaminan = subtotal;
            pageState.draft.jumlah_dibayar = 0;
            pageState.draft.metode_pembayaran = 'Gratis / Jaminan';
            if (!pageState.draft.catatan_kasir) {
              pageState.draft.catatan_kasir = `Ditanggung penuh oleh ${target.value === 'KIS' ? 'Kartu Indonesia Sehat (KIS)' : 'BPJS Kesehatan'}`;
            }
          } else {
            pageState.draft.potongan_jaminan = 0;
            pageState.draft.jumlah_dibayar = subtotal;
            pageState.draft.metode_pembayaran = 'Tunai';
          }
        }
        render();
      }
    });

    document.addEventListener('input', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.id === 'cashier-extra') {
        pageState.draft.biaya_tambahan = Number(target.value) || 0;
        updateTotalsOnly();
      } else if (target.id === 'cashier-potongan') {
        pageState.draft.potongan_jaminan = Number(target.value) || 0;
        updateTotalsOnly();
      } else if (target.id === 'cashier-paid') {
        pageState.draft.jumlah_dibayar = Number(target.value) || 0;
        updateTotalsOnly();
      } else if (target.id === 'cashier-note') {
        pageState.draft.catatan_kasir = target.value;
      }
    });

    document.addEventListener('submit', async (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement) || form.id !== 'form-cashier-pay') return;
      e.preventDefault();
      try {
        const res = await S.processPayment({
          id_transaksi: pageState.activeTxId,
          biaya_tambahan: pageState.draft.biaya_tambahan,
          jenis_jaminan: pageState.draft.jenis_jaminan,
          potongan_jaminan: pageState.draft.potongan_jaminan,
          status_bayar: pageState.draft.status_bayar,
          catatan_kasir: pageState.draft.catatan_kasir,
          metode_pembayaran: pageState.draft.metode_pembayaran,
          jumlah_dibayar: pageState.draft.jumlah_dibayar,
        });
        const txId = res.transaction.id_transaksi;
        pageState.activeTxId = null;
        S.toast(res.message);
        if (res.transaction.status_bayar === 'Lunas') {
          openReceiptModal(txId);
        } else {
          render();
        }
      } catch (err) {
        S.toast(err.message, true);
      }
    });

    S.init(render);
  });
})();