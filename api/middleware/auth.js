import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { existsSync, readFileSync } from "fs";
import db from "../db.js";

// Server tetap bisa jalan tanpa file kunci, tapi endpoint yang pakai auth() akan menolak.
const siap = existsSync(process.env.FIREBASE_KEY || "");
if (siap) {
  initializeApp({ credential: cert(JSON.parse(readFileSync(process.env.FIREBASE_KEY, "utf8"))) });
} else {
  console.warn("serviceAccountKey.json belum ada, endpoint yang butuh login belum bisa dipakai");
}

// Pakai: auth() cukup login, auth("owner") atau auth("karyawan", "owner") untuk batasi role.
// Hasil: req.uid dan req.email (dari Firebase) serta req.user (baris tabel users, null kalau belum daftar).
export default function auth(...roles) {
  return async (req, res, next) => {
    if (!siap) return res.status(500).json({ error: "Firebase belum diatur di server" });
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    if (!token) return res.status(401).json({ error: "Token tidak ada" });
    try {
      const data = await getAuth().verifyIdToken(token);
      req.uid = data.uid;
      req.email = data.email;
    } catch {
      return res.status(401).json({ error: "Token tidak valid" });
    }
    db.query("SELECT * FROM users WHERE firebase_uid = ? AND aktif = 1", [req.uid], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      req.user = rows[0] || null;
      if (roles.length && (!req.user || !roles.includes(req.user.role))) {
        return res.status(403).json({ error: "Tidak punya akses" });
      }
      next();
    });
  };
}
