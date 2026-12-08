import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';

import 'api_client.dart';
import 'app_router.dart';
import 'tema.dart';

/// Belum login: tampilkan halaman login.
/// Sudah login: ambil role dari GET /users/me, lalu buka halaman awal role itu.
class AuthGate extends StatelessWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snap) {
        if (snap.connectionState == ConnectionState.waiting) {
          return const Scaffold(body: Center(child: CircularProgressIndicator()));
        }
        final user = snap.data;
        if (user == null) return halamanLogin();
        return _HalamanRole(key: ValueKey(user.uid));
      },
    );
  }
}

class _HalamanRole extends StatefulWidget {
  const _HalamanRole({super.key});

  @override
  State<_HalamanRole> createState() => _HalamanRoleState();
}

class _HalamanRoleState extends State<_HalamanRole> {
  late Future<dynamic> _profil = ApiClient().get('/users/me');

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<dynamic>(
      future: _profil,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Scaffold(body: Center(child: CircularProgressIndicator()));
        }
        if (snap.hasError) return _gagal(snap.error);
        final role = (snap.data as Map)['role'] as String;
        return Theme(data: Tema.dari(Tema.warnaRole(role)), child: halamanAwal(role));
      },
    );
  }

  Widget _gagal(Object? error) {
    final belumTerdaftar = error is ApiException && error.statusCode == 404;
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                belumTerdaftar ? 'Data akun kamu belum ada di server.' : 'Tidak bisa terhubung ke server.',
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text('$error', textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodySmall),
              const SizedBox(height: 16),
              FilledButton(
                onPressed: () => setState(() => _profil = ApiClient().get('/users/me')),
                child: const Text('Coba lagi'),
              ),
              TextButton(onPressed: () => FirebaseAuth.instance.signOut(), child: const Text('Keluar')),
            ],
          ),
        ),
      ),
    );
  }
}
