// Fitur: Akun, Profil, dan Poin
// Penanggung jawab: Hera
import express from "express";
import db from "../db.js";
import auth from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

const teks = (v, max) => typeof v === "string" && v.trim() !== "" && v.trim().length <= max;

// Daftar akun baru setelah user dibuat di Firebase. Role selalu pelanggan.
// Akun owner pertama diubah manual di database: UPDATE users SET role='owner' WHERE email='...'
router.post("/", auth(), (req, res) => {
  if (req.user) return res.status(409).json({ error: "Akun sudah terdaftar" });
  const { nama, no_hp } = req.body;
  if (!teks(nama, 100)) return res.status(400).json({ error: "Nama wajib diisi (maksimal 100 huruf)" });
  if (no_hp != null && !teks(no_hp, 20)) return res.status(400).json({ error: "Nomor HP maksimal 20 karakter" });

  const sql = "INSERT INTO users (firebase_uid, nama, email, no_hp, role) VALUES (?, ?, ?, ?, 'pelanggan')";
  db.query(sql, [req.uid, nama.trim(), req.email || "", no_hp?.trim() || null], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    db.query("SELECT * FROM users WHERE id_user = ?", [result.insertId], (err2, rows) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(rows[0]);
    });
  });
});

// Data akun yang sedang login, termasuk role dan poin.
router.get("/me", auth(), (req, res) => {
  if (!req.user) return res.status(404).json({ error: "Akun belum terdaftar" });
  res.json(req.user);
});

// Ubah profil sendiri. Hanya nama dan nomor HP yang boleh diubah.
router.put("/me", auth(), (req, res) => {
  if (!req.user) return res.status(404).json({ error: "Akun belum terdaftar" });
  const { nama, no_hp } = req.body;
  if (!teks(nama, 100)) return res.status(400).json({ error: "Nama wajib diisi (maksimal 100 huruf)" });
  if (no_hp != null && !teks(no_hp, 20)) return res.status(400).json({ error: "Nomor HP maksimal 20 karakter" });

  db.query("UPDATE users SET nama = ?, no_hp = ? WHERE id_user = ?",
    [nama.trim(), no_hp?.trim() || null, req.user.id_user], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ...req.user, nama: nama.trim(), no_hp: no_hp?.trim() || null });
    });
});

export default router;
