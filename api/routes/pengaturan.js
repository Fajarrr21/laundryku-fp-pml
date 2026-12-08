// Fitur: Akun, Profil, dan Poin
// Penanggung jawab: Hera
import express from "express";
import db from "../db.js";
import auth from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

// Pengaturan yang boleh diubah owner. Semuanya angka bulat 0 atau lebih.
const KUNCI = ["order_per_potongan", "nominal_potongan", "ongkir_dasar"];

// Semua role: pengaturan sebagai objek, misalnya { ongkir_dasar: 5000, ... }
router.get("/", auth(), (req, res) => {
  db.query("SELECT nama, nilai FROM pengaturan", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(Object.fromEntries(rows.map((r) => [r.nama, Number(r.nilai)])));
  });
});

// Owner: kirim hanya kunci yang mau diubah, misalnya { "ongkir_dasar": 7000 }
router.put("/", auth("owner"), (req, res) => {
  const isi = Object.entries(req.body);
  if (isi.length === 0) return res.status(400).json({ error: "Tidak ada pengaturan yang dikirim" });
  for (const [k, v] of isi) {
    if (!KUNCI.includes(k)) return res.status(400).json({ error: `Pengaturan ${k} tidak dikenal` });
    if (!Number.isInteger(v) || v < 0) return res.status(400).json({ error: `${k} harus angka bulat 0 atau lebih` });
  }
  const sql = "INSERT INTO pengaturan (nama, nilai) VALUES ? ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)";
  db.query(sql, [isi.map(([k, v]) => [k, String(v)])], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(Object.fromEntries(isi));
  });
});

export default router;
