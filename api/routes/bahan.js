// Fitur: Keuangan dan Operasional Owner
// Penanggung jawab: Erik
import express from "express";
import db from "../db.js";
import auth from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

function cekBahan(b) {
  if (typeof b.nama_bahan !== "string" || b.nama_bahan.trim() === "" || b.nama_bahan.length > 50)
    return "Nama bahan wajib diisi (maksimal 50 huruf)";
  if (typeof b.satuan !== "string" || b.satuan.trim() === "" || b.satuan.length > 10) return "Satuan wajib diisi (misalnya kg, liter, pcs)";
  if (typeof b.stok_minimum !== "number" || b.stok_minimum < 0) return "Stok minimum harus angka 0 atau lebih";
  return null;
}

// Karyawan dan owner: daftar bahan. menipis = 1 kalau stok di bawah batas minimum.
router.get("/", auth("karyawan", "owner"), (req, res) => {
  db.query("SELECT *, stok < stok_minimum AS menipis FROM bahan ORDER BY nama_bahan", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Owner: tambah bahan baru. Stok awal diisi lewat POST /:id/stok jenis isi_ulang.
router.post("/", auth("owner"), (req, res) => {
  const salah = cekBahan(req.body);
  if (salah) return res.status(400).json({ error: salah });
  const { nama_bahan, satuan, stok_minimum } = req.body;
  db.query("INSERT INTO bahan (nama_bahan, satuan, stok_minimum) VALUES (?, ?, ?)",
    [nama_bahan.trim(), satuan.trim(), stok_minimum], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id_bahan: result.insertId, nama_bahan: nama_bahan.trim(), satuan: satuan.trim(), stok: 0, stok_minimum });
    });
});

router.put("/:id", auth("owner"), (req, res) => {
  const salah = cekBahan(req.body);
  if (salah) return res.status(400).json({ error: salah });
  const { nama_bahan, satuan, stok_minimum } = req.body;
  db.query("UPDATE bahan SET nama_bahan = ?, satuan = ?, stok_minimum = ? WHERE id_bahan = ?",
    [nama_bahan.trim(), satuan.trim(), stok_minimum, req.params.id], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ error: "Bahan tidak ditemukan" });
      res.json({ id_bahan: Number(req.params.id), nama_bahan: nama_bahan.trim(), satuan: satuan.trim(), stok_minimum });
    });
});

// Karyawan dan owner: catat pemakaian atau isi ulang. Body: { jenis: "pakai" | "isi_ulang", jumlah, id_order? }
// Stok dan riwayat_stok diubah dalam satu transaksi supaya tidak pernah selisih.
router.post("/:id/stok", auth("karyawan", "owner"), (req, res) => {
  const { jenis, jumlah, id_order = null } = req.body;
  if (!["pakai", "isi_ulang"].includes(jenis)) return res.status(400).json({ error: "Jenis harus pakai atau isi_ulang" });
  if (typeof jumlah !== "number" || jumlah <= 0) return res.status(400).json({ error: "Jumlah harus lebih dari 0" });

  db.getConnection((err, conn) => {
    if (err) return res.status(500).json({ error: err.message });
    const gagal = (status, pesan) => conn.rollback(() => { conn.release(); res.status(status).json({ error: pesan }); });

    conn.beginTransaction((err) => {
      if (err) { conn.release(); return res.status(500).json({ error: err.message }); }
      const ubah = jenis === "pakai"
        ? ["UPDATE bahan SET stok = stok - ? WHERE id_bahan = ? AND stok >= ?", [jumlah, req.params.id, jumlah]]
        : ["UPDATE bahan SET stok = stok + ? WHERE id_bahan = ?", [jumlah, req.params.id]];
      conn.query(ubah[0], ubah[1], (err, result) => {
        if (err) return gagal(500, err.message);
        if (result.affectedRows === 0) return gagal(400, "Bahan tidak ditemukan atau stok tidak cukup");
        conn.query("INSERT INTO riwayat_stok (id_bahan, id_user, id_order, jenis, jumlah) VALUES (?, ?, ?, ?, ?)",
          [req.params.id, req.user.id_user, id_order, jenis, jumlah], (err) => {
            if (err) return gagal(500, err.message);
            conn.query("SELECT * FROM bahan WHERE id_bahan = ?", [req.params.id], (err, rows) => {
              if (err) return gagal(500, err.message);
              conn.commit((err) => {
                if (err) return gagal(500, err.message);
                conn.release();
                res.status(201).json(rows[0]);
              });
            });
          });
      });
    });
  });
});

export default router;
