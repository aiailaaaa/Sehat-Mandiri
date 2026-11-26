(() => {
  'use strict';

  const STORAGE_KEY = 'sehat_mandiri_db_v2';
  const API_URL = 'api.php';

  function todayDateStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function offsetDateStr(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayDayName() {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days[new Date().getDay()] || 'Senin';
  }

  function nowDateTimeStr() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${todayDateStr()} ${hh}:${mm}:${ss}`;
  }

  function getInitialClinicData() {
    const today = todayDateStr();
    const yesterday = offsetDateStr(-1);
    const lastWeek = offsetDateStr(-7);
    const dayName = todayDayName();

    return {
      meta: {
        clinic_name: 'Klinik Sehat Mandiri',
        clinic_address: 'Jl. Kesehatan Raya No. 42, Bandung 40115',
        clinic_phone: '(022) 420-8812',
        seeded_date: today,
        today: today,
        today_day: dayName,
        last_updated: nowDateTimeStr(),
      },
      patients: [
        {
          id_pasien: 1,
          no_rm: 'RM-2026-0001',
          nik: '3273011504890001',
          nama_lengkap: 'Budi Santoso',
          tanggal_lahir: '1989-04-15',
          alamat: 'Jl. Cihampelas No. 18, Bandung',
          no_hp: '081234567801',
          created_at: `${lastWeek} 08:15:00`,
        },
        {
          id_pasien: 2,
          no_rm: 'RM-2026-0002',
          nik: '3273022208920004',
          nama_lengkap: 'Siti Aminah',
          tanggal_lahir: '1992-08-22',
          alamat: 'Jl. Dago Pakar Barat No. 7, Bandung',
          no_hp: '081345678902',
          created_at: `${lastWeek} 09:30:00`,
        },
        {
          id_pasien: 3,
          no_rm: 'RM-2026-0003',
          nik: '3273050911850002',
          nama_lengkap: 'Agus Setiawan',
          tanggal_lahir: '1985-11-09',
          alamat: 'Jl. Soekarno Hatta No. 214, Bandung',
          no_hp: '085678901203',
          created_at: `${yesterday} 10:10:00`,
        },
        {
          id_pasien: 4,
          no_rm: 'RM-2026-0004',
          nik: '3273081403960003',
          nama_lengkap: 'Dewi Lestari',
          tanggal_lahir: '1996-03-14',
          alamat: 'Jl. Setiabudi No. 91, Bandung',
          no_hp: '082198765404',
          created_at: `${yesterday} 13:45:00`,
        },
        {
          id_pasien: 5,
          no_rm: 'RM-2026-0005',
          nik: '3273112707900005',
          nama_lengkap: 'Rina Kartika',
          tanggal_lahir: '1990-07-27',
          alamat: 'Jl. Buah Batu No. 56, Bandung',
          no_hp: '081901234505',
          created_at: `${lastWeek} 11:00:00`,
        },
        {
          id_pasien: 6,
          no_rm: 'RM-2026-0006',
          nik: '3273140301210002',
          nama_lengkap: 'Raka Pratama',
          tanggal_lahir: '2021-01-03',
          alamat: 'Jl. Antapani Lama No. 33, Bandung',
          no_hp: '081776543206',
          created_at: `${yesterday} 15:20:00`,
        },
      ],
      doctors: [
        {
          id_dokter: 1,
          kode_antrean: 'U',
          nama_dokter: 'dr. Hendra Wijaya',
          poli: 'Poli Umum',
          spesialisasi: 'Dokter Umum',
          tarif_jasa: 50000,
          status_aktif: true,
        },
        {
          id_dokter: 2,
          kode_antrean: 'G',
          nama_dokter: 'drg. Ratna Puspita',
          poli: 'Poli Gigi',
          spesialisasi: 'Dokter Gigi Umum',
          tarif_jasa: 85000,
          status_aktif: true,
        },
        {
          id_dokter: 3,
          kode_antrean: 'A',
          nama_dokter: 'dr. Bima Pratama, Sp.A',
          poli: 'Poli Anak',
          spesialisasi: 'Spesialis Anak',
          tarif_jasa: 95000,
          status_aktif: true,
        },
      ],
      schedules: [
        {
          id_jadwal: 1,
          id_dokter: 1,
          hari_praktik: dayName,
          jam_mulai: '08:00',
          jam_selesai: '14:00',
          kuota_harian: 25,
          status_jadwal: 'Tersedia',
        },
        {
          id_jadwal: 2,
          id_dokter: 2,
          hari_praktik: dayName,
          jam_mulai: '09:00',
          jam_selesai: '15:00',
          kuota_harian: 15,
          status_jadwal: 'Tersedia',
        },
        {
          id_jadwal: 3,
          id_dokter: 3,
          hari_praktik: dayName,
          jam_mulai: '13:00',
          jam_selesai: '18:00',
          kuota_harian: 20,
          status_jadwal: 'Tersedia',
        },
        {
          id_jadwal: 4,
          id_dokter: 1,
          hari_praktik: dayName === 'Sabtu' ? 'Senin' : 'Sabtu',
          jam_mulai: '08:00',
          jam_selesai: '12:00',
          kuota_harian: 20,
          status_jadwal: 'Tersedia',
        },
      ],
      queues: [
        {
          id_antrean: 1,
          id_pasien: 1,
          id_dokter: 1,
          id_jadwal: 1,
          nomor_antrean: 'U-001',
          tanggal_antrean: lastWeek,
          sumber_daftar: 'Mandiri',
          keluhan_awal: 'Demam ringan dan nyeri tenggorokan',
          status: 'Selesai',
          created_at: `${lastWeek} 08:20:00`,
        },
        {
          id_antrean: 2,
          id_pasien: 5,
          id_dokter: 2,
          id_jadwal: 2,
          nomor_antrean: 'G-001',
          tanggal_antrean: yesterday,
          sumber_daftar: 'Walk-in',
          keluhan_awal: 'Nyeri gigi geraham kanan bawah',
          status: 'Selesai',
          created_at: `${yesterday} 09:40:00`,
        },
        {
          id_antrean: 3,
          id_pasien: 1,
          id_dokter: 1,
          id_jadwal: 1,
          nomor_antrean: 'U-001',
          tanggal_antrean: today,
          sumber_daftar: 'Mandiri',
          keluhan_awal: 'Kontrol tekanan darah dan pusing ringan',
          status: 'Selesai',
          created_at: `${today} 08:05:00`,
        },
        {
          id_antrean: 4,
          id_pasien: 2,
          id_dokter: 1,
          id_jadwal: 1,
          nomor_antrean: 'U-002',
          tanggal_antrean: today,
          sumber_daftar: 'Walk-in',
          keluhan_awal: 'Batuk kering sejak 3 hari lalu',
          status: 'Diperiksa',
          created_at: `${today} 08:22:00`,
        },
        {
          id_antrean: 5,
          id_pasien: 3,
          id_dokter: 1,
          id_jadwal: 1,
          nomor_antrean: 'U-003',
          tanggal_antrean: today,
          sumber_daftar: 'Mandiri',
          keluhan_awal: 'Nyeri ulu hati dan mual setelah makan',
          status: 'Menunggu',
          created_at: `${today} 08:35:00`,
        },
        {
          id_antrean: 6,
          id_pasien: 4,
          id_dokter: 2,
          id_jadwal: 2,
          nomor_antrean: 'G-001',
          tanggal_antrean: today,
          sumber_daftar: 'Mandiri',
          keluhan_awal: 'Pembersihan karang gigi rutin',
          status: 'Menunggu',
          created_at: `${today} 09:05:00`,
        },
      ],
      medical_records: [
        {
          id_rekam_medis: 1,
          id_antrean: 1,
          id_pasien: 1,
          id_dokter: 1,
          tanggal_periksa: `${lastWeek} 08:45:00`,
          keluhan: 'Demam 37.9 C sejak 2 hari, tenggorokan terasa gatal saat menelan.',
          diagnosis: 'Faringitis Akut (J02.9)',
          tindakan: 'Pemeriksaan fisik THT dan edukasi istirahat cukup',
          resep_obat: [
            { nama_obat: 'Paracetamol 500mg', dosis: '3x1 tablet sesudah makan', jumlah: 10, harga_satuan: 1500 },
            { nama_obat: 'Vitamin C 500mg', dosis: '1x1 tablet sesudah makan', jumlah: 10, harga_satuan: 2000 },
          ],
          biaya_jasa: 50000,
          biaya_obat: 35000,
        },
        {
          id_rekam_medis: 2,
          id_antrean: 2,
          id_pasien: 5,
          id_dokter: 2,
          tanggal_periksa: `${yesterday} 10:15:00`,
          keluhan: 'Nyeri berdenyut pada gigi geraham kanan bawah sejak malam hari.',
          diagnosis: 'Pulpitis Reversibel (K04.0)',
          tindakan: 'Pembersihan kavitas dan penambalan sementara',
          resep_obat: [
            { nama_obat: 'Asam Mefenamat 500mg', dosis: '3x1 tablet bila nyeri (sesudah makan)', jumlah: 10, harga_satuan: 2500 },
            { nama_obat: 'Amoxicillin 500mg', dosis: '3x1 kapsul sampai habis', jumlah: 15, harga_satuan: 2000 },
          ],
          biaya_jasa: 135000,
          biaya_obat: 55000,
        },
        {
          id_rekam_medis: 3,
          id_antrean: 3,
          id_pasien: 1,
          id_dokter: 1,
          tanggal_periksa: `${today} 08:25:00`,
          keluhan: 'Pusing ringan di bagian tengkuk sejak bangun tidur, riwayat hipertensi terkontrol.',
          diagnosis: 'Hipertensi Esensial Derajat I (I10)',
          tindakan: 'Konsultasi dokter umum dan pengukuran tekanan darah (140/90 mmHg)',
          resep_obat: [
            { nama_obat: 'Amlodipine 5mg', dosis: '1x1 tablet pagi hari', jumlah: 10, harga_satuan: 2000 },
            { nama_obat: 'Paracetamol 500mg', dosis: '3x1 tablet bila pusing', jumlah: 6, harga_satuan: 1500 },
          ],
          biaya_jasa: 50000,
          biaya_obat: 29000,
        },
      ],
      transactions: [
        {
          id_transaksi: 1,
          no_transaksi: `TRX-${lastWeek.replace(/-/g, '')}-001`,
          id_rekam_medis: 1,
          id_pasien: 1,
          rincian_biaya_jasa: 50000,
          rincian_biaya_obat: 35000,
          biaya_tambahan: 0,
          catatan_kasir: 'Pembayaran lunas',
          total_bayar: 85000,
          jumlah_dibayar: 100000,
          kembalian: 15000,
          metode_pembayaran: 'Tunai',
          status_bayar: 'Lunas',
          tanggal_bayar: `${lastWeek} 08:52:00`,
        },
        {
          id_transaksi: 2,
          no_transaksi: `TRX-${yesterday.replace(/-/g, '')}-001`,
          id_rekam_medis: 2,
          id_pasien: 5,
          rincian_biaya_jasa: 135000,
          rincian_biaya_obat: 55000,
          biaya_tambahan: 0,
          catatan_kasir: 'Pembayaran QRIS terverifikasi',
          total_bayar: 190000,
          jumlah_dibayar: 190000,
          kembalian: 0,
          metode_pembayaran: 'QRIS',
          status_bayar: 'Lunas',
          tanggal_bayar: `${yesterday} 10:23:00`,
        },
        {
          id_transaksi: 3,
          no_transaksi: `TRX-${today.replace(/-/g, '')}-001`,
          id_rekam_medis: 3,
          id_pasien: 1,
          rincian_biaya_jasa: 50000,
          rincian_biaya_obat: 29000,
          biaya_tambahan: 0,
          catatan_kasir: '',
          total_bayar: 79000,
          jumlah_dibayar: 0,
          kembalian: 0,
          metode_pembayaran: null,
          status_bayar: 'Belum Lunas',
          tanggal_bayar: null,
        },
      ],
      catalog_medicines: [
        { nama_obat: 'Paracetamol 500mg', harga_satuan: 1500, default_dosis: '3x1 tablet sesudah makan' },
        { nama_obat: 'Amoxicillin 500mg', harga_satuan: 2000, default_dosis: '3x1 kapsul sampai habis' },
        { nama_obat: 'Ambroxol 30mg', harga_satuan: 1800, default_dosis: '3x1 tablet sesudah makan' },
        { nama_obat: 'Cetirizine 10mg', harga_satuan: 2200, default_dosis: '1x1 tablet malam hari' },
        { nama_obat: 'Omeprazole 20mg', harga_satuan: 3000, default_dosis: '2x1 kapsul sebelum makan' },
        { nama_obat: 'Antasida Doen', harga_satuan: 1200, default_dosis: '3x1 tablet kunyah sebelum makan' },
        { nama_obat: 'Asam Mefenamat 500mg', harga_satuan: 2500, default_dosis: '3x1 tablet bila nyeri' },
        { nama_obat: 'Amlodipine 5mg', harga_satuan: 2000, default_dosis: '1x1 tablet pagi hari' },
        { nama_obat: 'Vitamin C 500mg', harga_satuan: 2000, default_dosis: '1x1 tablet sesudah makan' },
        { nama_obat: 'Oralit Sachet', harga_satuan: 2500, default_dosis: '1 sachet tiap buang air' },
      ],
      catalog_services: [
        { nama_tindakan: 'Konsultasi Dokter Umum', tarif: 50000 },
        { nama_tindakan: 'Konsultasi Dokter Gigi', tarif: 85000 },
        { nama_tindakan: 'Konsultasi Dokter Spesialis Anak', tarif: 95000 },
        { nama_tindakan: 'Pembersihan Karang Gigi (Scaling)', tarif: 150000 },
        { nama_tindakan: 'Penambalan Gigi Sementara', tarif: 135000 },
        { nama_tindakan: 'Tindakan Nebulizer', tarif: 45000 },
        { nama_tindakan: 'Cek Tekanan Darah & Gula Darah Sewaktu', tarif: 35000 },
        { nama_tindakan: 'Perawatan Luka Ringan', tarif: 60000 },
      ],
    };
  }

  let _mode = 'local'; // 'api' | 'local'
  let _data = null;
  const _listeners = [];

  function notifyListeners() {
    _listeners.forEach((fn) => {
      try {
        fn(_data);
      } catch (_) {}
    });
  }

  function readLocalDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.patients)) {
          parsed.meta = parsed.meta || {};
          parsed.meta.today = todayDateStr();
          parsed.meta.today_day = todayDayName();
          return parsed;
        }
      }
    } catch (_) {}
    const fresh = getInitialClinicData();
    writeLocalDb(fresh);
    return fresh;
  }

  function writeLocalDb(db) {
    db.meta.last_updated = nowDateTimeStr();
    db.meta.today = todayDateStr();
    db.meta.today_day = todayDayName();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (_) {}
    return db;
  }

  function nextId(items, key) {
    let max = 0;
    for (const item of items) {
      const v = Number(item[key] || 0);
      if (v > max) max = v;
    }
    return max + 1;
  }

  async function apiRequest(action, method = 'GET', payload = null) {
    const opts = { method, cache: 'no-store' };
    if (method === 'POST') {
      opts.headers = { 'Content-Type': 'application/json' };
      opts.body = JSON.stringify(payload || {});
    }
    const res = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, opts);
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.message || 'Permintaan server gagal.');
    }
    return json;
  }

  async function init(onChange) {
    if (typeof onChange === 'function') {
      _listeners.push(onChange);
    }
    if (location.protocol !== 'file:') {
      try {
        const json = await apiRequest('bootstrap', 'GET');
        _mode = 'api';
        _data = json.data;
        writeLocalDb(_data);
        notifyListeners();
        startSync();
        return _data;
      } catch (_) {
        _mode = 'local';
      }
    } else {
      _mode = 'local';
    }
    _data = readLocalDb();
    notifyListeners();
    startSync();
    return _data;
  }

  let _syncTimer = null;
  function startSync() {
    if (_syncTimer) return;
    window.addEventListener('storage', (ev) => {
      if (ev.key === STORAGE_KEY && _mode === 'local') {
        _data = readLocalDb();
        notifyListeners();
      }
    });
    _syncTimer = setInterval(async () => {
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      const modalRoot = document.getElementById('modal-root');
      const modalOpen = modalRoot && modalRoot.children.length > 0;
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);
      if (isTyping || modalOpen) return;

      if (_mode === 'api') {
        try {
          const json = await apiRequest('bootstrap', 'GET');
          _data = json.data;
          notifyListeners();
        } catch (_) {}
      }
    }, 4500);
  }

  async function refresh() {
    if (_mode === 'api') {
      const json = await apiRequest('bootstrap', 'GET');
      _data = json.data;
    } else {
      _data = readLocalDb();
    }
    notifyListeners();
    return _data;
  }

  // =========================================================================
  // DOMAIN OPERATIONS (API or LocalStorage seamless)
  // =========================================================================
  async function resetDemo() {
    if (_mode === 'api') {
      const res = await apiRequest('reset_demo', 'POST', {});
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    _data = writeLocalDb(getInitialClinicData());
    notifyListeners();
    return { ok: true, message: 'Data demo berhasil dikembalikan ke kondisi awal.', data: _data };
  }

  async function registerPatient(payload) {
    if (_mode === 'api') {
      const res = await apiRequest('register_patient', 'POST', payload);
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    const db = readLocalDb();
    const nik = String(payload.nik || '').replace(/\D/g, '');
    const nama = String(payload.nama_lengkap || '').trim();
    const tgl = String(payload.tanggal_lahir || '').trim();
    const alamat = String(payload.alamat || '').trim();
    const hp = String(payload.no_hp || '').trim();

    if (nik.length !== 16) throw new Error('NIK wajib terdiri dari tepat 16 digit angka.');
    if (!nama || !tgl || !alamat || !hp) throw new Error('Seluruh kolom biodata wajib diisi lengkap.');

    const dup = db.patients.find((p) => p.nik === nik);
    if (dup) throw new Error(`NIK sudah terdaftar dengan Nomor Rekam Medis ${dup.no_rm}.`);

    const year = new Date().getFullYear();
    let maxSeq = 0;
    db.patients.forEach((p) => {
      const m = String(p.no_rm || '').match(/RM-\d{4}-(\d+)/);
      if (m) maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
    });
    const noRm = `RM-${year}-${String(maxSeq + 1).padStart(4, '0')}`;

    const newPatient = {
      id_pasien: nextId(db.patients, 'id_pasien'),
      no_rm: noRm,
      nik,
      nama_lengkap: nama,
      tanggal_lahir: tgl,
      alamat,
      no_hp: hp,
      created_at: nowDateTimeStr(),
    };
    db.patients.push(newPatient);
    _data = writeLocalDb(db);
    notifyListeners();
    return { ok: true, message: `Pendaftaran pasien berhasil. Nomor Rekam Medis: ${noRm}`, patient: newPatient, data: _data };
  }

  async function verifyPatient(identifier) {
    if (_mode === 'api') {
      return await apiRequest('verify_patient', 'POST', { identifier });
    }
    const db = readLocalDb();
    const clean = String(identifier || '').trim().toUpperCase();
    if (!clean) throw new Error('Masukkan NIK atau Nomor Rekam Medis (No. RM).');
    const found = db.patients.find((p) => p.no_rm.toUpperCase() === clean || p.nik === clean);
    if (!found) throw new Error('Data pasien tidak ditemukan. Periksa kembali NIK atau No. RM Anda.');
    return { ok: true, patient: found };
  }

  async function createQueue(payload) {
    if (_mode === 'api') {
      const res = await apiRequest('create_queue', 'POST', payload);
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    const db = readLocalDb();
    const today = todayDateStr();
    const idPasien = Number(payload.id_pasien);
    const idJadwal = Number(payload.id_jadwal);
    const sumber = payload.sumber_daftar === 'Walk-in' ? 'Walk-in' : 'Mandiri';
    const keluhan = String(payload.keluhan_awal || '').trim();

    const patient = db.patients.find((p) => Number(p.id_pasien) === idPasien);
    if (!patient) throw new Error('Data pasien tidak valid.');
    const schedule = db.schedules.find((s) => Number(s.id_jadwal) === idJadwal);
    if (!schedule || schedule.status_jadwal !== 'Tersedia') throw new Error('Jadwal praktik dokter tidak tersedia.');
    const doctor = db.doctors.find((d) => Number(d.id_dokter) === Number(schedule.id_dokter));
    if (!doctor || !doctor.status_aktif) throw new Error('Dokter sedang tidak aktif praktik.');

    const dupQueue = db.queues.find(
      (q) =>
        q.tanggal_antrean === today &&
        Number(q.id_dokter) === Number(doctor.id_dokter) &&
        Number(q.id_pasien) === idPasien &&
        (q.status === 'Menunggu' || q.status === 'Diperiksa')
    );
    if (dupQueue) {
      throw new Error(`Pasien sudah memiliki antrean aktif (${dupQueue.nomor_antrean}) pada ${doctor.poli} hari ini.`);
    }

    const activeCount = db.queues.filter(
      (q) => q.tanggal_antrean === today && Number(q.id_dokter) === Number(doctor.id_dokter) && q.status !== 'Dibatalkan'
    ).length;
    if (activeCount >= Number(schedule.kuota_harian)) {
      throw new Error('Kuota antrean dokter untuk hari ini sudah penuh.');
    }

    const allDocToday = db.queues.filter(
      (q) => q.tanggal_antrean === today && Number(q.id_dokter) === Number(doctor.id_dokter)
    ).length;
    const nomor = `${doctor.kode_antrean}-${String(allDocToday + 1).padStart(3, '0')}`;

    const newQ = {
      id_antrean: nextId(db.queues, 'id_antrean'),
      id_pasien: idPasien,
      id_dokter: Number(doctor.id_dokter),
      id_jadwal: idJadwal,
      nomor_antrean: nomor,
      tanggal_antrean: today,
      sumber_daftar: sumber,
      keluhan_awal: keluhan || 'Pemeriksaan umum',
      status: 'Menunggu',
      created_at: nowDateTimeStr(),
    };
    db.queues.push(newQ);
    _data = writeLocalDb(db);
    notifyListeners();
    return { ok: true, message: `Nomor antrean ${nomor} berhasil diterbitkan untuk ${doctor.nama_dokter}.`, queue: newQ, data: _data };
  }

  async function updateQueueStatus(idAntrean, status) {
    if (_mode === 'api') {
      const res = await apiRequest('update_queue_status', 'POST', { id_antrean: idAntrean, status });
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    const db = readLocalDb();
    const q = db.queues.find((item) => Number(item.id_antrean) === Number(idAntrean));
    if (!q) throw new Error('Antrean tidak ditemukan.');
    q.status = status;
    _data = writeLocalDb(db);
    notifyListeners();
    return { ok: true, message: `Status antrean diperbarui menjadi ${status}.`, data: _data };
  }

  async function saveSchedule(payload) {
    if (_mode === 'api') {
      const res = await apiRequest('save_schedule', 'POST', payload);
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    const db = readLocalDb();
    const idJadwal = Number(payload.id_jadwal || 0);
    if (idJadwal > 0) {
      const sch = db.schedules.find((s) => Number(s.id_jadwal) === idJadwal);
      if (!sch) throw new Error('Jadwal tidak ditemukan.');
      Object.assign(sch, {
        id_dokter: Number(payload.id_dokter),
        hari_praktik: payload.hari_praktik,
        jam_mulai: payload.jam_mulai,
        jam_selesai: payload.jam_selesai,
        kuota_harian: Math.max(1, Number(payload.kuota_harian || 20)),
        status_jadwal: payload.status_jadwal,
      });
    } else {
      db.schedules.push({
        id_jadwal: nextId(db.schedules, 'id_jadwal'),
        id_dokter: Number(payload.id_dokter),
        hari_praktik: payload.hari_praktik,
        jam_mulai: payload.jam_mulai,
        jam_selesai: payload.jam_selesai,
        kuota_harian: Math.max(1, Number(payload.kuota_harian || 20)),
        status_jadwal: payload.status_jadwal || 'Tersedia',
      });
    }
    _data = writeLocalDb(db);
    notifyListeners();
    return { ok: true, message: 'Jadwal praktik dokter berhasil disimpan.', data: _data };
  }

  async function toggleSchedule(idJadwal, statusJadwal) {
    if (_mode === 'api') {
      const res = await apiRequest('toggle_schedule', 'POST', { id_jadwal: idJadwal, status_jadwal: statusJadwal });
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    const db = readLocalDb();
    const sch = db.schedules.find((s) => Number(s.id_jadwal) === Number(idJadwal));
    if (!sch) throw new Error('Jadwal tidak ditemukan.');
    sch.status_jadwal = statusJadwal;
    _data = writeLocalDb(db);
    notifyListeners();
    return { ok: true, message: `Status jadwal berhasil diubah menjadi ${statusJadwal}.`, data: _data };
  }

  async function saveMedicalRecord(payload) {
    if (_mode === 'api') {
      const res = await apiRequest('save_medical_record', 'POST', payload);
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    const db = readLocalDb();
    const idAntrean = Number(payload.id_antrean);
    const q = db.queues.find((item) => Number(item.id_antrean) === idAntrean);
    if (!q) throw new Error('Data antrean tidak ditemukan.');
    if (!payload.keluhan || !payload.diagnosis || !payload.tindakan) {
      throw new Error('Keluhan, diagnosis, dan tindakan medis wajib diisi.');
    }

    const resep = (Array.isArray(payload.resep_obat) ? payload.resep_obat : [])
      .filter((r) => String(r.nama_obat || '').trim() !== '')
      .map((r) => ({
        nama_obat: String(r.nama_obat).trim(),
        dosis: String(r.dosis || 'Sesuai anjuran dokter').trim(),
        jumlah: Math.max(1, Number(r.jumlah || 1)),
        harga_satuan: Math.max(0, Number(r.harga_satuan || 0)),
      }));

    const biayaJasa = Math.max(0, Number(payload.biaya_jasa || 0));
    const biayaObat = resep.reduce((acc, o) => acc + o.jumlah * o.harga_satuan, 0);
    const idRm = nextId(db.medical_records, 'id_rekam_medis');

    const newRm = {
      id_rekam_medis: idRm,
      id_antrean: idAntrean,
      id_pasien: q.id_pasien,
      id_dokter: q.id_dokter,
      tanggal_periksa: nowDateTimeStr(),
      keluhan: String(payload.keluhan).trim(),
      diagnosis: String(payload.diagnosis).trim(),
      tindakan: String(payload.tindakan).trim(),
      resep_obat: resep,
      biaya_jasa: biayaJasa,
      biaya_obat: biayaObat,
    };
    db.medical_records.push(newRm);
    q.status = 'Selesai';

    const todayCode = todayDateStr().replace(/-/g, '');
    const countTodayTrx = db.transactions.filter((t) => String(t.no_transaksi).includes(`TRX-${todayCode}-`)).length;
    const noTrx = `TRX-${todayCode}-${String(countTodayTrx + 1).padStart(3, '0')}`;

    const newTrx = {
      id_transaksi: nextId(db.transactions, 'id_transaksi'),
      no_transaksi: noTrx,
      id_rekam_medis: idRm,
      id_pasien: q.id_pasien,
      rincian_biaya_jasa: biayaJasa,
      rincian_biaya_obat: biayaObat,
      biaya_tambahan: 0,
      catatan_kasir: '',
      total_bayar: biayaJasa + biayaObat,
      jumlah_dibayar: 0,
      kembalian: 0,
      metode_pembayaran: null,
      status_bayar: 'Belum Lunas',
      tanggal_bayar: null,
    };
    db.transactions.push(newTrx);
    _data = writeLocalDb(db);
    notifyListeners();
    return {
      ok: true,
      message: `Rekam medis & resep tersimpan. Tagihan ${noTrx} diteruskan ke Kasir.`,
      medical_record: newRm,
      transaction: newTrx,
      data: _data,
    };
  }

  async function processPayment(payload) {
    if (_mode === 'api') {
      const res = await apiRequest('process_payment', 'POST', payload);
      _data = res.data;
      writeLocalDb(_data);
      notifyListeners();
      return res;
    }
    const db = readLocalDb();
    const trx = db.transactions.find((t) => Number(t.id_transaksi) === Number(payload.id_transaksi));
    if (!trx) throw new Error('Transaksi tidak ditemukan.');
    if (trx.status_bayar === 'Lunas') throw new Error('Transaksi ini sudah berstatus Lunas.');

    const extra = Math.max(0, Number(payload.biaya_tambahan || 0));
    const total = Number(trx.rincian_biaya_jasa) + Number(trx.rincian_biaya_obat) + extra;
    const metode = ['Tunai', 'QRIS', 'Transfer', 'Debit'].includes(payload.metode_pembayaran)
      ? payload.metode_pembayaran
      : 'Tunai';
    const dibayar = metode === 'Tunai' ? Number(payload.jumlah_dibayar || 0) : total;
    if (dibayar < total) throw new Error('Jumlah pembayaran tidak boleh kurang dari total tagihan.');

    trx.biaya_tambahan = extra;
    trx.catatan_kasir = String(payload.catatan_kasir || '').trim();
    trx.total_bayar = total;
    trx.jumlah_dibayar = dibayar;
    trx.kembalian = Math.max(0, dibayar - total);
    trx.metode_pembayaran = metode;
    trx.status_bayar = 'Lunas';
    trx.tanggal_bayar = nowDateTimeStr();

    _data = writeLocalDb(db);
    notifyListeners();
    return { ok: true, message: 'Pembayaran berhasil diproses. Kuitansi siap dicetak.', transaction: trx, data: _data };
  }

  // =========================================================================
  // UI SHARED UTILITIES
  // =========================================================================
  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    return 'Rp ' + (Number(amount) || 0).toLocaleString('id-ID');
  }

  function formatDateId(dateStr) {
    if (!dateStr) return '-';
    const parts = String(dateStr).split(' ')[0].split('-');
    if (parts.length !== 3) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${parts[2]} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[0]}`;
  }

  function formatDateTimeId(dtStr) {
    if (!dtStr) return '-';
    const [d, t] = String(dtStr).split(' ');
    return `${formatDateId(d)}${t ? ', ' + t.slice(0, 5) : ''}`;
  }

  function calcAge(birthDateStr) {
    if (!birthDateStr) return '-';
    const birth = new Date(birthDateStr);
    if (Number.isNaN(birth.getTime())) return '-';
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return `${age} thn`;
  }

  function statusPill(status) {
    let cls = 'muted';
    if (status === 'Menunggu' || status === 'Belum Lunas') cls = 'amber';
    else if (status === 'Diperiksa') cls = 'blue';
    else if (status === 'Selesai' || status === 'Lunas' || status === 'Tersedia') cls = 'emerald';
    return `<span class="status-pill ${cls}">${esc(status)}</span>`;
  }

  function toast(message, isError = false) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  function openModal(title, bodyHtml, footerHtml = '', wide = false) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" data-modal-backdrop="1">
        <div class="modal-box ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3 class="modal-title">${esc(title)}</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal="1" aria-label="Tutup">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    refreshIcons();
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function renderRoleSwitcherLinks(currentPage) {
    const links = [
      { href: 'index.html', id: 'index', label: 'Portal Utama' },
      { href: 'pasien.html', id: 'pasien', label: 'Pasien (Mandiri)' },
      { href: 'admin.html', id: 'admin', label: 'Admin / Resepsionis' },
      { href: 'dokter.html', id: 'dokter', label: 'Dokter' },
      { href: 'kasir.html', id: 'kasir', label: 'Kasir' },
    ];
    return links
      .map(
        (item) => `
          <a href="${item.href}" class="role-link ${currentPage === item.id ? 'active' : ''}">
            <span>${esc(item.label)}</span>
            <span class="role-dot"></span>
          </a>
        `
      )
      .join('');
  }

  function emptyStateHtml(iconName, title, desc) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon"><i data-lucide="${esc(iconName)}"></i></div>
        <div class="empty-state-title">${esc(title)}</div>
        <div class="empty-state-desc">${esc(desc)}</div>
      </div>
    `;
  }

  // Global modal close handler
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.closest('[data-close-modal]') || t.matches('[data-modal-backdrop]')) {
      closeModal();
    }
  });

  window.ClinicStore = {
    init,
    refresh,
    resetDemo,
    registerPatient,
    verifyPatient,
    createQueue,
    updateQueueStatus,
    saveSchedule,
    toggleSchedule,
    saveMedicalRecord,
    processPayment,
    getData: () => _data,
    getMode: () => _mode,
    getTodayStr: () => (_data && _data.meta && _data.meta.today) || todayDateStr(),
    getTodayDay: () => (_data && _data.meta && _data.meta.today_day) || todayDayName(),
    getPatient: (id) => (_data ? _data.patients.find((p) => Number(p.id_pasien) === Number(id)) || null : null),
    getDoctor: (id) => (_data ? _data.doctors.find((d) => Number(d.id_dokter) === Number(id)) || null : null),
    getSchedule: (id) => (_data ? _data.schedules.find((s) => Number(s.id_jadwal) === Number(id)) || null : null),
    getTodaySchedules: () => {
      if (!_data) return [];
      const day = (_data.meta && _data.meta.today_day) || todayDayName();
      return _data.schedules.filter((s) => s.hari_praktik === day);
    },
    countTodayQueueForDoctor: (docId) => {
      if (!_data) return 0;
      const today = (_data.meta && _data.meta.today) || todayDateStr();
      return _data.queues.filter(
        (q) => q.tanggal_antrean === today && Number(q.id_dokter) === Number(docId) && q.status !== 'Dibatalkan'
      ).length;
    },
    esc,
    formatRupiah,
    formatDateId,
    formatDateTimeId,
    calcAge,
    statusPill,
    toast,
    openModal,
    closeModal,
    refreshIcons,
    renderRoleSwitcherLinks,
    emptyStateHtml,
  };
})();
