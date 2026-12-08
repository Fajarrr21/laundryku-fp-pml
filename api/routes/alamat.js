// Fitur: Akun, Profil, dan Poin
// Penanggung jawab: Hera
import express from "express";
import db from "../db.js";
import auth from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

function cekAlamat(b) {
  if (typeof b.alamat_lengkap !== "string" || b.alamat_lengkap.trim() === "") return "Alamat lengkap wajib diisi";
  if (b.label != null && (typeof b.label !== "string" || b.label.length > 30)) return "Label maksimal 30 huruf";
  if (b.catatan != null && (typeof b.catatan !== "string" || b.catatan.length > 150)) return "Catatan maksimal 150 huruf";
  return null;
}

// Pelanggan hanya bisa mengelola alamat miliknya sendiri.
router.get("/", auth("pelanggan"), (req, res) => {
  db.query("SELECT * FROM alamat WHERE id_user = ? ORDER BY id_alamat", [req.user.id_user], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post("/", auth("pelanggan"), (req, res) => {
  const salah = cekAlamat(req.body);
  if (salah) return res.status(400).json({ error: salah });
  const { label = null, alamat_lengkap, catatan = null } = req.body;
  db.query("INSERT INTO alamat (id_user, label, alamat_lengkap, catatan) VALUES (?, ?, ?, ?)",
    [req.user.id_user, label, alamat_lengkap.trim(), catatan], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id_alamat: result.insertId, id_user: req.user.id_user, label, alamat_lengkap: alamat_lengkap.trim(), catatan });
    });
});

router.put("/:id", auth("pelanggan"), (req, res) => {
  const salah = cekAlamat(req.body);
  if (salah) return res.status(400).json({ error: salah });
  const { label = null, alamat_lengkap, catatan = null } = req.body;
  db.query("UPDATE alamat SET label = ?, alamat_lengkap = ?, catatan = ? WHERE id_alamat = ? AND id_user = ?",
    [label, alamat_lengkap.trim(), catatan, req.params.id, req.user.id_user], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ error: "Alamat tidak ditemukan" });
      res.json({ id_alamat: Number(req.params.id), id_user: req.user.id_user, label, alamat_lengkap: alamat_lengkap.trim(), catatan });
    });
});

router.delete("/:id", auth("pelanggan"), (req, res) => {
  db.query("DELETE FROM alamat WHERE id_alamat = ? AND id_user = ?", [req.params.id, req.user.id_user], (err, result) => {
    // alamat yang sudah dipakai order tidak boleh dihapus (foreign key)
    if (err?.code === "ER_ROW_IS_REFERENCED_2") return res.status(409).json({ error: "Alamat sudah dipakai di pesanan, tidak bisa dihapus" });
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: "Alamat tidak ditemukan" });
    res.status(204).end();
  });
});

export default router;
