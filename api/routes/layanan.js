// Fitur: Keuangan dan Operasional Owner
// Penanggung jawab: Erik
import express from "express";
import db from "../db.js";
import auth from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

// Cek isi form layanan. Mengembalikan pesan error, atau null kalau valid.
function cekLayanan(b) {
  if (typeof b.nama_layanan !== "string" || b.nama_layanan.trim() === "" || b.nama_layanan.length > 100)
    return "Nama layanan wajib diisi (maksimal 100 huruf)";
  if (!["kg", "pcs"].includes(b.satuan)) return "Satuan harus kg atau pcs";
  for (const k of ["harga", "harga_express", "estimasi_hari"])
    if (!Number.isInteger(b[k]) || b[k] < 0) return `${k} harus angka bulat 0 atau lebih`;
  return null;
}

// Semua role: daftar layanan aktif. Owner bisa lihat semua dengan ?semua=1
router.get("/", auth(), (req, res) => {
  const semua = req.query.semua === "1" && req.user?.role === "owner";
  const sql = semua ? "SELECT * FROM layanan ORDER BY id_layanan" : "SELECT * FROM layanan WHERE aktif = 1 ORDER BY id_layanan";
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post("/", auth("owner"), (req, res) => {
  const salah = cekLayanan(req.body);
  if (salah) return res.status(400).json({ error: salah });
  const { nama_layanan, satuan, harga, harga_express, estimasi_hari } = req.body;
  db.query(
    "INSERT INTO layanan (nama_layanan, satuan, harga, harga_express, estimasi_hari) VALUES (?, ?, ?, ?, ?)",
    [nama_layanan.trim(), satuan, harga, harga_express, estimasi_hari],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id_layanan: result.insertId, ...req.body, aktif: 1 });
    });
});

// Ubah layanan, termasuk menonaktifkan (aktif: false) supaya tidak muncul di booking.
router.put("/:id", auth("owner"), (req, res) => {
  const salah = cekLayanan(req.body);
  if (salah) return res.status(400).json({ error: salah });
  const { nama_layanan, satuan, harga, harga_express, estimasi_hari, aktif = true } = req.body;
  db.query(
    "UPDATE layanan SET nama_layanan = ?, satuan = ?, harga = ?, harga_express = ?, estimasi_hari = ?, aktif = ? WHERE id_layanan = ?",
    [nama_layanan.trim(), satuan, harga, harga_express, estimasi_hari, aktif ? 1 : 0, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ error: "Layanan tidak ditemukan" });
      res.json({ id_layanan: Number(req.params.id), ...req.body, aktif: aktif ? 1 : 0 });
    });
});

export default router;
