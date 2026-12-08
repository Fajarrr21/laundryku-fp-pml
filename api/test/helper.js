// Pembantu tes: database tes sendiri per file, login Firebase diganti header x-test-uid.
import { mock, before, after } from "node:test";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import express from "express";

// routes: { "/api/users": "../routes/users.js", ... }
export async function siapkan(namaDb, routes) {
  process.env.DB_NAME = namaDb;
  const mysql = `"${process.env.MYSQL_BIN || "C:/xampp/mysql/bin/mysql.exe"}" -u ${process.env.DB_USER || "root"}`;
  execSync(`${mysql} -e "DROP DATABASE IF EXISTS ${namaDb}"`);
  execSync(mysql, { input: readFileSync("database.sql", "utf8").replaceAll("laundryku;", `${namaDb};`) });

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

  const app = express();
  app.use(express.json());
  for (const [path, file] of Object.entries(routes)) app.use(path, (await import(file)).default);

  let server, base;
  before(() => new Promise((r) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); }); }));
  after(() => { server.close(); db.end(); });

  const kirim = async (method, path, uid, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", "x-test-uid": uid },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: res.status === 204 ? null : await res.json() };
  };

  // Buat user langsung di database dengan role tertentu.
  const buatUser = (uid, role) => new Promise((r, j) =>
    db.query("INSERT INTO users (firebase_uid, nama, email, role) VALUES (?, ?, ?, ?)", [uid, uid, `${uid}@tes.id`, role],
      (err, res) => (err ? j(err) : r(res.insertId))));

  return { db, kirim, buatUser };
}
