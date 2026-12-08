import mysql from "mysql2";
import "dotenv/config";

// pool: koneksi dibuka ulang otomatis kalau putus
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export default db;
