// Fitur: Pembayaran dan Komplain (termasuk setoran kas)
// Penanggung jawab: Satriyo
import express from "express";
import db from "../db.js";
import auth from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

// Tulis endpoint di sini. Contoh:
// router.get("/", auth(), (req, res) => {
//   db.query("SELECT ...", [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     res.json(rows);
//   });
// });

export default router;
