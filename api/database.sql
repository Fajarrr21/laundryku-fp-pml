-- Database LaundryKu (14 tabel). Jalankan sekali di phpMyAdmin atau MySQL Workbench.
CREATE DATABASE IF NOT EXISTS laundryku;
USE laundryku;

CREATE TABLE users (
  id_user INT AUTO_INCREMENT PRIMARY KEY,
  firebase_uid VARCHAR(128) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  no_hp VARCHAR(20),
  role ENUM('pelanggan','karyawan','owner') NOT NULL DEFAULT 'pelanggan',
  poin INT NOT NULL DEFAULT 0,
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alamat (
  id_alamat INT AUTO_INCREMENT PRIMARY KEY,
  id_user INT NOT NULL,
  label VARCHAR(30),
  alamat_lengkap TEXT NOT NULL,
  catatan VARCHAR(150),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

CREATE TABLE layanan (
  id_layanan INT AUTO_INCREMENT PRIMARY KEY,
  nama_layanan VARCHAR(100) NOT NULL,
  satuan ENUM('kg','pcs') NOT NULL,
  harga INT NOT NULL,
  harga_express INT NOT NULL,
  estimasi_hari INT NOT NULL,
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE orders (
  id_order INT AUTO_INCREMENT PRIMARY KEY,
  kode_order VARCHAR(20) NOT NULL UNIQUE,
  id_pelanggan INT NOT NULL,
  id_karyawan INT NULL,
  id_alamat INT NULL,
  tipe ENUM('reguler','express') NOT NULL DEFAULT 'reguler',
  metode_serah ENUM('antar_sendiri','jemput_antar') NOT NULL DEFAULT 'antar_sendiri',
  tanggal_masuk DATETIME NULL,
  tenggat DATETIME NULL,
  total INT NOT NULL DEFAULT 0,
  ongkir INT NOT NULL DEFAULT 0,
  potongan_poin INT NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'Diterima',
  status_bayar ENUM('belum','lunas') NOT NULL DEFAULT 'belum',
  rating TINYINT NULL,
  ulasan TEXT NULL,
  FOREIGN KEY (id_pelanggan) REFERENCES users(id_user),
  FOREIGN KEY (id_karyawan) REFERENCES users(id_user),
  FOREIGN KEY (id_alamat) REFERENCES alamat(id_alamat)
);

CREATE TABLE order_layanan (
  id_order_layanan INT AUTO_INCREMENT PRIMARY KEY,
  id_order INT NOT NULL,
  id_layanan INT NOT NULL,
  jumlah DECIMAL(5,2) NOT NULL,
  subtotal INT NOT NULL,
  FOREIGN KEY (id_order) REFERENCES orders(id_order),
  FOREIGN KEY (id_layanan) REFERENCES layanan(id_layanan)
);

CREATE TABLE item_order (
  id_item INT AUTO_INCREMENT PRIMARY KEY,
  id_order INT NOT NULL,
  jenis_item VARCHAR(50) NOT NULL,
  jumlah INT NOT NULL DEFAULT 1,
  kelompok_warna ENUM('putih','terang','gelap'),
  kondisi_awal VARCHAR(150),
  foto VARCHAR(255),
  cek_terima BOOLEAN NOT NULL DEFAULT FALSE,
  cek_serah BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (id_order) REFERENCES orders(id_order)
);

CREATE TABLE riwayat_status (
  id_riwayat INT AUTO_INCREMENT PRIMARY KEY,
  id_order INT NOT NULL,
  id_user INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  catatan VARCHAR(150),
  waktu DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_order) REFERENCES orders(id_order),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

CREATE TABLE antar_jemput (
  id_antar_jemput INT AUTO_INCREMENT PRIMARY KEY,
  id_order INT NOT NULL,
  id_kurir INT NULL,
  jenis ENUM('jemput','antar') NOT NULL,
  jadwal DATETIME NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'dijadwalkan',
  waktu_selesai DATETIME NULL,
  FOREIGN KEY (id_order) REFERENCES orders(id_order),
  FOREIGN KEY (id_kurir) REFERENCES users(id_user)
);

CREATE TABLE pembayaran (
  id_pembayaran INT AUTO_INCREMENT PRIMARY KEY,
  id_order INT NOT NULL,
  id_karyawan INT NOT NULL,
  jumlah INT NOT NULL,
  metode ENUM('tunai','transfer') NOT NULL,
  waktu DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_order) REFERENCES orders(id_order),
  FOREIGN KEY (id_karyawan) REFERENCES users(id_user)
);

CREATE TABLE komplain (
  id_komplain INT AUTO_INCREMENT PRIMARY KEY,
  id_order INT NOT NULL,
  isi TEXT NOT NULL,
  foto VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'baru',
  tanggapan TEXT,
  nominal_ganti_rugi INT NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_order) REFERENCES orders(id_order)
);

CREATE TABLE pengeluaran (
  id_pengeluaran INT AUTO_INCREMENT PRIMARY KEY,
  id_user INT NOT NULL,
  kategori VARCHAR(30) NOT NULL,
  jumlah INT NOT NULL,
  keterangan VARCHAR(150),
  tanggal DATE NOT NULL,
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

CREATE TABLE bahan (
  id_bahan INT AUTO_INCREMENT PRIMARY KEY,
  nama_bahan VARCHAR(50) NOT NULL,
  satuan VARCHAR(10) NOT NULL,
  stok DECIMAL(7,2) NOT NULL DEFAULT 0,
  stok_minimum DECIMAL(7,2) NOT NULL DEFAULT 0
);

CREATE TABLE riwayat_stok (
  id_riwayat_stok INT AUTO_INCREMENT PRIMARY KEY,
  id_bahan INT NOT NULL,
  id_user INT NOT NULL,
  id_order INT NULL,
  jenis ENUM('pakai','isi_ulang') NOT NULL,
  jumlah DECIMAL(7,2) NOT NULL,
  waktu DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_bahan) REFERENCES bahan(id_bahan),
  FOREIGN KEY (id_user) REFERENCES users(id_user),
  FOREIGN KEY (id_order) REFERENCES orders(id_order)
);

CREATE TABLE pengaturan (
  id_pengaturan INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(50) NOT NULL UNIQUE,
  nilai VARCHAR(50) NOT NULL
);

-- Data awal contoh (boleh diubah owner lewat aplikasi)
INSERT INTO layanan (nama_layanan, satuan, harga, harga_express, estimasi_hari) VALUES
  ('Cuci Setrika', 'kg', 7000, 10000, 3),
  ('Cuci Kering', 'kg', 5000, 8000, 2),
  ('Setrika Saja', 'kg', 4000, 6000, 2),
  ('Cuci Sepatu', 'pcs', 20000, 30000, 3),
  ('Cuci Bed Cover', 'pcs', 25000, 35000, 3);

INSERT INTO pengaturan (nama, nilai) VALUES
  ('order_per_potongan', '10'),
  ('nominal_potongan', '5000'),
  ('ongkir_dasar', '5000');
