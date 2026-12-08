import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';

/// Halaman pertama setelah login, sesuai role dari tabel users.
/// Ganti HalamanSementara dengan halaman asli begitu fiturnya jadi.
Widget halamanAwal(String role) => switch (role) {
      'karyawan' => const HalamanSementara(judul: 'Tugas Hari Ini', catatan: 'Dibuat Naufal di #5'),
      'owner' => const HalamanSementara(judul: 'Dashboard', catatan: 'Dibuat Erik di #7'),
      _ => const HalamanSementara(judul: 'Beranda', catatan: 'Dibuat Afri di #2'),
    };

/// Halaman login sementara. Diganti halaman login dan daftar dari Hera di #1.
Widget halamanLogin() => const HalamanSementara(judul: 'Login', catatan: 'Dibuat Hera di #1', bisaKeluar: false);

class HalamanSementara extends StatelessWidget {
  const HalamanSementara({super.key, required this.judul, required this.catatan, this.bisaKeluar = true});

  final String judul;
  final String catatan;
  final bool bisaKeluar;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(judul),
        actions: [
          if (bisaKeluar)
            IconButton(
              tooltip: 'Keluar',
              icon: const Icon(Icons.logout),
              onPressed: () => FirebaseAuth.instance.signOut(),
            ),
        ],
      ),
      body: Center(child: Text(catatan)),
    );
  }
}
