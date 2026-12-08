import express from "express";
import cors from "cors";
import "dotenv/config";

import users from "./routes/users.js";
import alamat from "./routes/alamat.js";
import pengaturan from "./routes/pengaturan.js";
import booking from "./routes/booking.js";
import antarJemput from "./routes/antar_jemput.js";
import items from "./routes/items.js";
import orders from "./routes/orders.js";
import pembayaran from "./routes/pembayaran.js";
import komplain from "./routes/komplain.js";
import pengeluaran from "./routes/pengeluaran.js";
import bahan from "./routes/bahan.js";
import laporan from "./routes/laporan.js";
import layanan from "./routes/layanan.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Semua route sudah didaftarkan di sini. Anggota cukup mengisi file di folder routes/.
app.use("/api/users", users);
app.use("/api/alamat", alamat);
app.use("/api/pengaturan", pengaturan);
app.use("/api/booking", booking);
app.use("/api/antar-jemput", antarJemput);
app.use("/api/orders/:id/items", items);
app.use("/api/orders", orders);
app.use("/api/pembayaran", pembayaran);
app.use("/api/komplain", komplain);
app.use("/api/pengeluaran", pengeluaran);
app.use("/api/bahan", bahan);
app.use("/api/laporan", laporan);
app.use("/api/layanan", layanan);

app.get("/", (req, res) => res.send("LaundryKu API berjalan"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server jalan di http://localhost:${PORT}`));
