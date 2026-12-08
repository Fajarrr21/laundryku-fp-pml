// Tes endpoint users dan layanan ke database laundryku_test, tanpa Firebase.
// Jalankan: npm test  (MySQL harus nyala)
import { test, mock, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import express from "express";

process.env.DB_NAME = "laundryku_test";
const mysqlBin = process.env.MYSQL_BIN || "C:/xampp/mysql/bin/mysql.exe";
const sql = readFileSync("database.sql", "utf8").replaceAll("laundryku;", "laundryku_test;");
execSync(`"${mysqlBin}" -u ${process.env.DB_USER || "root"} -e "DROP DATABASE IF EXISTS laundryku_test"`);
execSync(`"${mysqlBin}" -u ${process.env.DB_USER || "root"}`, { input: sql });

// Ganti middleware auth: header x-test-uid dianggap UID yang login.
const { default: db } = await import("../db.js");
mock.module("../middleware/auth.js", {
  defaultExport: (...roles) => (req, res, next) => {
    req.uid = req.headers["x-test-uid"];
    req.email = `${req.uid}@tes.id`;
    db.query("SELECT * FROM users WHERE firebase_uid = ?", [req.uid], (err, rows) => {
      req.user = rows?.[0] || null;
      if (roles.length && (!req.user || !roles.includes(req.user.role))) return res.status(403).json({ error: "Tidak punya akses" });
      next();
    });
  },
});
const { default: users } = await import("../routes/users.js");
const { default: layanan } = await import("../routes/layanan.js");

let server, base;
before(() => new Promise((r) => {
  const app = express();
  app.use(express.json());
  app.use("/api/users", users);
  app.use("/api/layanan", layanan);
  server = app.listen(0, () => { base = `http://localhost:${server.address().port}/api`; r(); });
}));
after(() => { server.close(); db.end(); });

const kirim = async (method, path, uid, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", "x-test-uid": uid },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
};

test("daftar, lihat, dan ubah profil", async () => {
  assert.equal((await kirim("GET", "/users/me", "u1")).status, 404);
  assert.equal((await kirim("POST", "/users", "u1", { nama: "" })).status, 400);

  const daftar = await kirim("POST", "/users", "u1", { nama: " Hera ", no_hp: "0812", role: "owner" });
  assert.equal(daftar.status, 201);
  assert.equal(daftar.data.nama, "Hera");
  assert.equal(daftar.data.role, "pelanggan", "role dari body harus diabaikan");

  assert.equal((await kirim("POST", "/users", "u1", { nama: "Hera" })).status, 409);
  assert.equal((await kirim("PUT", "/users/me", "u1", { nama: "Hera F" })).data.nama, "Hera F");
  assert.equal((await kirim("GET", "/users/me", "u1")).data.email, "u1@tes.id");
});

test("layanan: semua role bisa lihat, hanya owner bisa ubah", async () => {
  const daftar = await kirim("GET", "/layanan", "u1");
  assert.equal(daftar.status, 200);
  assert.equal(daftar.data.length, 5);

  const baru = { nama_layanan: "Cuci Karpet", satuan: "pcs", harga: 30000, harga_express: 45000, estimasi_hari: 4 };
  assert.equal((await kirim("POST", "/layanan", "u1", baru)).status, 403);

  await kirim("POST", "/users", "own", { nama: "Owner" });
  db.query("UPDATE users SET role = 'owner' WHERE firebase_uid = 'own'");
  await new Promise((r) => setTimeout(r, 100));

  assert.equal((await kirim("POST", "/layanan", "own", { ...baru, satuan: "liter" })).status, 400);
  const dibuat = await kirim("POST", "/layanan", "own", baru);
  assert.equal(dibuat.status, 201);

  const nonaktif = await kirim("PUT", `/layanan/${dibuat.data.id_layanan}`, "own", { ...baru, aktif: false });
  assert.equal(nonaktif.status, 200);
  assert.equal((await kirim("GET", "/layanan", "u1")).data.length, 5, "layanan nonaktif tidak muncul");
  assert.equal((await kirim("GET", "/layanan?semua=1", "own")).data.length, 6);
  assert.equal((await kirim("PUT", "/layanan/999", "own", baru)).status, 404);
});
