-- Skema Basis Data Sistem Informasi Klinik "Sehat Mandiri"
-- Kompatibel dengan MySQL 8.0+ / MariaDB (Laragon)

CREATE DATABASE IF NOT EXISTS klinik_sehat_mandiri
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE klinik_sehat_mandiri;

CREATE TABLE Pasien (
  id_pasien INT AUTO_INCREMENT PRIMARY KEY,
  no_rm VARCHAR(20) NOT NULL UNIQUE,
  nik CHAR(16) NOT NULL UNIQUE,
  nama_lengkap VARCHAR(120) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  alamat TEXT NOT NULL,
  no_hp VARCHAR(20) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Dokter (
  id_dokter INT AUTO_INCREMENT PRIMARY KEY,
  kode_antrean CHAR(1) NOT NULL DEFAULT 'U',
  nama_dokter VARCHAR(120) NOT NULL,
  poli VARCHAR(80) NOT NULL,
  spesialisasi VARCHAR(100) NOT NULL,
  tarif_jasa INT NOT NULL DEFAULT 50000,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE Jadwal_Dokter (
  id_jadwal INT AUTO_INCREMENT PRIMARY KEY,
  id_dokter INT NOT NULL,
  hari_praktik VARCHAR(20) NOT NULL,
  jam_mulai TIME NOT NULL,
  jam_selesai TIME NOT NULL,
  kuota_harian INT NOT NULL DEFAULT 25,
  status_jadwal ENUM('Tersedia', 'Penuh', 'Libur') NOT NULL DEFAULT 'Tersedia',
  CONSTRAINT fk_jadwal_dokter FOREIGN KEY (id_dokter) REFERENCES Dokter(id_dokter) ON DELETE CASCADE
);

CREATE TABLE Antrean (
  id_antrean INT AUTO_INCREMENT PRIMARY KEY,
  id_pasien INT NOT NULL,
  id_dokter INT NOT NULL,
  id_jadwal INT NOT NULL,
  nomor_antrean VARCHAR(15) NOT NULL,
  tanggal_antrean DATE NOT NULL,
  sumber_daftar ENUM('Mandiri', 'Walk-in') NOT NULL DEFAULT 'Mandiri',
  keluhan_awal VARCHAR(255) NULL,
  status ENUM('Menunggu', 'Diperiksa', 'Selesai', 'Dibatalkan') NOT NULL DEFAULT 'Menunggu',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_antrean_pasien FOREIGN KEY (id_pasien) REFERENCES Pasien(id_pasien) ON DELETE CASCADE,
  CONSTRAINT fk_antrean_dokter FOREIGN KEY (id_dokter) REFERENCES Dokter(id_dokter) ON DELETE CASCADE,
  CONSTRAINT fk_antrean_jadwal FOREIGN KEY (id_jadwal) REFERENCES Jadwal_Dokter(id_jadwal) ON DELETE CASCADE
);

CREATE TABLE Rekam_Medis (
  id_rekam_medis INT AUTO_INCREMENT PRIMARY KEY,
  id_antrean INT NOT NULL UNIQUE,
  id_pasien INT NOT NULL,
  id_dokter INT NOT NULL,
  tanggal_periksa DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  keluhan TEXT NOT NULL,
  diagnosis VARCHAR(255) NOT NULL,
  tindakan TEXT NOT NULL,
  resep_obat JSON NOT NULL,
  biaya_jasa INT NOT NULL DEFAULT 0,
  biaya_obat INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_rm_antrean FOREIGN KEY (id_antrean) REFERENCES Antrean(id_antrean) ON DELETE CASCADE,
  CONSTRAINT fk_rm_pasien FOREIGN KEY (id_pasien) REFERENCES Pasien(id_pasien) ON DELETE CASCADE,
  CONSTRAINT fk_rm_dokter FOREIGN KEY (id_dokter) REFERENCES Dokter(id_dokter) ON DELETE CASCADE
);

CREATE TABLE Transaksi_Pembayaran (
  id_transaksi INT AUTO_INCREMENT PRIMARY KEY,
  no_transaksi VARCHAR(25) NOT NULL UNIQUE,
  id_rekam_medis INT NOT NULL UNIQUE,
  id_pasien INT NOT NULL,
  rincian_biaya_jasa INT NOT NULL DEFAULT 0,
  rincian_biaya_obat INT NOT NULL DEFAULT 0,
  biaya_tambahan INT NOT NULL DEFAULT 0,
  catatan_kasir VARCHAR(255) NULL,
  total_bayar INT NOT NULL DEFAULT 0,
  jumlah_dibayar INT NOT NULL DEFAULT 0,
  kembalian INT NOT NULL DEFAULT 0,
  metode_pembayaran ENUM('Tunai', 'QRIS', 'Transfer', 'Debit') NULL,
  status_bayar ENUM('Belum Lunas', 'Lunas') NOT NULL DEFAULT 'Belum Lunas',
  tanggal_bayar DATETIME NULL,
  CONSTRAINT fk_trx_rm FOREIGN KEY (id_rekam_medis) REFERENCES Rekam_Medis(id_rekam_medis) ON DELETE CASCADE,
  CONSTRAINT fk_trx_pasien FOREIGN KEY (id_pasien) REFERENCES Pasien(id_pasien) ON DELETE CASCADE
);
