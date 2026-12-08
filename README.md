# LaundryKu

Final Project Pemrograman Mobile Lanjut, kelas IF24S, Universitas Amikom Purwokerto.

## Panduan GitHub kelompok

Satu repository: **laundryku-fp-pml** (https://github.com/Fajarrr21/laundryku-fp-pml). Isinya folder `app` (Flutter) dan `api` (Express.js).
Setiap anggota punya satu branch dengan namanya sendiri, dan hanya kerja di branch itu.

## Pembagian branch dan folder

| Anggota | Branch | Folder Flutter (`app/lib/features/`) | File backend (`api/routes/`) |
|---|---|---|---|
| Erik | `erik` | `keuangan/` | `pengeluaran.js`, `bahan.js`, `laporan.js`, `layanan.js` |
| Afri | `afri` | `booking/` | `booking.js` |
| Hera | `hera` | `akun/` | `users.js`, `alamat.js`, `pengaturan.js` |
| Putra | `putra` | `antar_jemput/` | `antar_jemput.js` |
| Naufal | `naufal` | `proses_order/` | `orders.js` |
| Satriyo | `satriyo` | `pembayaran_komplain/` | `pembayaran.js`, `komplain.js` |
| Fajar | `fajar` | `penerimaan/`, `core/` | `items.js`, `server.js`, `db.js`, `middleware/` |

**Fajar jadi pendamping di setiap branch.** Fajar ikut di-assign di setiap Issue dan boleh commit di branch siapa pun untuk membantu atau backup pekerjaan.

Aturan utama: **ubah folder dan file milikmu saja.** File bersama (`pubspec.yaml`, `main.dart`, router, `server.js`) dipegang Fajar. Kalau butuh package atau route baru, bilang di grup.

## A. Sekali saja, untuk Fajar (pemilik repo)

1. Buat repository `laundryku-fp-pml` di GitHub (Public).
2. Push kerangka awal: folder `app` hasil `flutter create`, folder `api` dengan semua file route (boleh masih kosong), semua package di `pubspec.yaml`, dan `api/database.sql`.
   Sebelum push pertama, isi `.gitignore` supaya data rahasia tidak ikut ter-upload (repo ini public):
   ```
   api/.env
   api/node_modules/
   api/uploads/
   api/serviceAccountKey.json
   app/android/key.properties
   *.jks
   ```
   Password MySQL ditaruh di `api/.env`, dan setiap anggota membuat `.env` sendiri dari contoh `api/.env.example`.
3. Buat 7 branch dari main: `erik`, `afri`, `hera`, `putra`, `naufal`, `satriyo`, `fajar`.
4. Settings, Collaborators, Add people: undang 6 anggota dan dosen (pakai username GitHub atau email).
5. Settings, Branches: lindungi `main` (wajib lewat Pull Request).
6. Tab Issues: buat 1 Issue per fitur, isi daftar tugas dari proposal tabel 21, lalu Assignees ke pemiliknya dan ke Fajar.

## B. Sekali saja, untuk setiap anggota

1. Buat akun GitHub, lalu install Git dari https://git-scm.com/download/win
2. Atur nama dan email. **Email wajib sama dengan email akun GitHub**, kalau beda commit-mu tidak terhitung atas namamu.
   ```
   git config --global user.name "Nama Kamu"
   git config --global user.email "email-github-kamu@gmail.com"
   ```
3. Buka email, klik undangan dari GitHub, pilih Accept invitation.
4. Clone repo dan pindah ke branch-mu (ganti `namamu`, misalnya `afri`):
   ```
   git clone https://github.com/Fajarrr21/laundryku-fp-pml.git
   cd laundryku-fp-pml
   git checkout namamu
   ```
5. Buka folder `laundryku-fp-pml` di VS Code.

## C. Setiap kali mau ngerjain

```
git checkout namamu
git pull origin namamu
git pull origin main
```
Baris kedua mengambil kode yang mungkin ditambahkan Fajar di branch-mu. Baris ketiga mengambil pekerjaan teman yang sudah digabung ke main.

Setelah selesai satu bagian kecil (misalnya satu halaman jadi):
```
git add .
git commit -m "feat: tambah form booking"
git push origin namamu
```
Contoh pesan commit: `feat: ...` untuk fitur baru, `fix: ...` untuk perbaikan. Minimal **1 commit per minggu, total minimal 5**.

## Khusus Fajar: bantu di branch anggota

```
git checkout erik
git pull origin erik
```
Kerjakan, lalu commit dan push ke branch itu (`git push origin erik`). Kabari pemilik branch supaya dia `git pull` sebelum lanjut.

## D. Kalau satu bagian fitur sudah jalan

1. Buka repo di GitHub, klik **Compare and pull request** (dari branch-mu ke `main`).
2. Tulis singkat apa yang dikerjakan, lalu Create pull request.
3. Fajar cek, lalu merge pakai **Create a merge commit** (jangan Squash, supaya commit tiap anggota tetap tercatat).
4. Centang tugas yang sudah selesai di Issue milikmu.

## Cara menjalankan di laptop

Backend:
```
cd api
npm install
copy .env.example .env
npm run dev
```
Isi password MySQL di `api/.env`. Buat database dengan menjalankan `api/database.sql` di phpMyAdmin. File `serviceAccountKey.json` minta ke Fajar lewat chat pribadi, jangan lewat GitHub.

Aplikasi:
```
cd app
flutter pub get
flutter run
```
Kalau pakai HP asli, ganti alamat di `app/lib/core/api.dart` dengan IP laptop.

## Kalau ada masalah

- `flutter pub get` error "unable to find git in your path": jalankan `git config --global --add safe.directory C:/flutter`
- `git push` ditolak: jalankan `git pull origin namamu` dulu, lalu push lagi.
- Muncul tulisan CONFLICT: jangan dipaksa, kirim screenshot ke grup.
