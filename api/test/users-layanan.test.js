// Tes endpoint users dan layanan ke database laundryku_test, tanpa Firebase.
// Jalankan: npm test  (MySQL harus nyala)
import { test } from "node:test";
import assert from "node:assert/strict";
import { siapkan } from "./helper.js";

const { kirim, buatUser } = await siapkan("laundryku_test_users", {
  "/api/users": "../routes/users.js",
  "/api/layanan": "../routes/layanan.js",
});

test("daftar, lihat, dan ubah profil", async () => {
  assert.equal((await kirim("GET", "/api/users/me", "u1")).status, 404);
  assert.equal((await kirim("POST", "/api/users", "u1", { nama: "" })).status, 400);

  const daftar = await kirim("POST", "/api/users", "u1", { nama: " Hera ", no_hp: "0812", role: "owner" });
  assert.equal(daftar.status, 201);
  assert.equal(daftar.data.nama, "Hera");
  assert.equal(daftar.data.role, "pelanggan", "role dari body harus diabaikan");

  assert.equal((await kirim("POST", "/api/users", "u1", { nama: "Hera" })).status, 409);
  assert.equal((await kirim("PUT", "/api/users/me", "u1", { nama: "Hera F" })).data.nama, "Hera F");
  assert.equal((await kirim("GET", "/api/users/me", "u1")).data.email, "u1@tes.id");
});

test("layanan: semua role bisa lihat, hanya owner bisa ubah", async () => {
  const daftar = await kirim("GET", "/api/layanan", "u1");
  assert.equal(daftar.status, 200);
  assert.equal(daftar.data.length, 5);

  const baru = { nama_layanan: "Cuci Karpet", satuan: "pcs", harga: 30000, harga_express: 45000, estimasi_hari: 4 };
  assert.equal((await kirim("POST", "/api/layanan", "u1", baru)).status, 403);

  await buatUser("own", "owner");

  assert.equal((await kirim("POST", "/api/layanan", "own", { ...baru, satuan: "liter" })).status, 400);
  const dibuat = await kirim("POST", "/api/layanan", "own", baru);
  assert.equal(dibuat.status, 201);

  const nonaktif = await kirim("PUT", `/api/layanan/${dibuat.data.id_layanan}`, "own", { ...baru, aktif: false });
  assert.equal(nonaktif.status, 200);
  assert.equal((await kirim("GET", "/api/layanan", "u1")).data.length, 5, "layanan nonaktif tidak muncul");
  assert.equal((await kirim("GET", "/api/layanan?semua=1", "own")).data.length, 6);
  assert.equal((await kirim("PUT", "/api/layanan/999", "own", baru)).status, 404);
});
