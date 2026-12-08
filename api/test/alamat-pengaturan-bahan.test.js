// Tes endpoint alamat, pengaturan, dan bahan. Jalankan: npm test (MySQL harus nyala)
import { test } from "node:test";
import assert from "node:assert/strict";
import { siapkan } from "./helper.js";

const { db, kirim, buatUser } = await siapkan("laundryku_test_master", {
  "/api/alamat": "../routes/alamat.js",
  "/api/pengaturan": "../routes/pengaturan.js",
  "/api/bahan": "../routes/bahan.js",
});
await buatUser("p1", "pelanggan");
await buatUser("p2", "pelanggan");
await buatUser("kar", "karyawan");
await buatUser("own", "owner");

test("alamat hanya bisa dikelola pemiliknya", async () => {
  assert.equal((await kirim("POST", "/api/alamat", "p1", { alamat_lengkap: " " })).status, 400);
  const a = await kirim("POST", "/api/alamat", "p1", { label: "Kos", alamat_lengkap: "Jl. Mawar 1" });
  assert.equal(a.status, 201);
  const id = a.data.id_alamat;

  assert.equal((await kirim("GET", "/api/alamat", "p1")).data.length, 1);
  assert.equal((await kirim("GET", "/api/alamat", "p2")).data.length, 0);
  assert.equal((await kirim("PUT", `/api/alamat/${id}`, "p2", { alamat_lengkap: "curang" })).status, 404);
  assert.equal((await kirim("DELETE", `/api/alamat/${id}`, "p2")).status, 404);
  assert.equal((await kirim("GET", "/api/alamat", "kar")).status, 403);

  assert.equal((await kirim("PUT", `/api/alamat/${id}`, "p1", { label: "Rumah", alamat_lengkap: "Jl. Melati 2" })).data.label, "Rumah");
  assert.equal((await kirim("DELETE", `/api/alamat/${id}`, "p1")).status, 204);
  assert.equal((await kirim("GET", "/api/alamat", "p1")).data.length, 0);
});

test("alamat yang dipakai order tidak bisa dihapus", async () => {
  const a = await kirim("POST", "/api/alamat", "p1", { alamat_lengkap: "Jl. Kenanga 3" });
  await new Promise((r) => db.query(
    "INSERT INTO orders (kode_order, id_pelanggan, id_alamat) SELECT 'LDR-0001', id_user, ? FROM users WHERE firebase_uid = 'p1'",
    [a.data.id_alamat], r));
  assert.equal((await kirim("DELETE", `/api/alamat/${a.data.id_alamat}`, "p1")).status, 409);
});

test("pengaturan dibaca semua role, diubah owner saja", async () => {
  assert.deepEqual((await kirim("GET", "/api/pengaturan", "p1")).data, { order_per_potongan: 10, nominal_potongan: 5000, ongkir_dasar: 5000 });
  assert.equal((await kirim("PUT", "/api/pengaturan", "kar", { ongkir_dasar: 1 })).status, 403);
  assert.equal((await kirim("PUT", "/api/pengaturan", "own", { ongkir_dasar: -1 })).status, 400);
  assert.equal((await kirim("PUT", "/api/pengaturan", "own", { diskon_rahasia: 1 })).status, 400);
  assert.equal((await kirim("PUT", "/api/pengaturan", "own", { ongkir_dasar: 7000 })).status, 200);
  assert.equal((await kirim("GET", "/api/pengaturan", "p1")).data.ongkir_dasar, 7000);
});

test("stok bahan: isi ulang, pakai, tidak boleh minus", async () => {
  assert.equal((await kirim("POST", "/api/bahan", "kar", { nama_bahan: "Deterjen", satuan: "kg", stok_minimum: 2 })).status, 403);
  const b = await kirim("POST", "/api/bahan", "own", { nama_bahan: "Deterjen", satuan: "kg", stok_minimum: 2 });
  assert.equal(b.status, 201);
  const id = b.data.id_bahan;

  assert.equal(Number((await kirim("POST", `/api/bahan/${id}/stok`, "own", { jenis: "isi_ulang", jumlah: 5 })).data.stok), 5);
  assert.equal(Number((await kirim("POST", `/api/bahan/${id}/stok`, "kar", { jenis: "pakai", jumlah: 3.5 })).data.stok), 1.5);
  assert.equal((await kirim("POST", `/api/bahan/${id}/stok`, "kar", { jenis: "pakai", jumlah: 2 })).status, 400);
  assert.equal((await kirim("POST", `/api/bahan/${id}/stok`, "kar", { jenis: "buang", jumlah: 1 })).status, 400);

  const daftar = await kirim("GET", "/api/bahan", "kar");
  assert.equal(daftar.data[0].menipis, 1);
  assert.equal((await kirim("GET", "/api/bahan", "p1")).status, 403);

  const riwayat = await new Promise((r) => db.query("SELECT jenis, jumlah FROM riwayat_stok WHERE id_bahan = ?", [id], (e, rows) => r(rows)));
  assert.equal(riwayat.length, 2, "stok gagal tidak boleh tercatat di riwayat");
});
