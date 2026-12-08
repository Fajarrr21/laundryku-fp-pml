import 'package:flutter/material.dart';

/// Warna per role sesuai wireframe: biru pelanggan, hijau tosca karyawan, ungu owner.
class Tema {
  static const pelanggan = Color(0xFF1E88E5);
  static const karyawan = Color(0xFF00897B);
  static const owner = Color(0xFF5E35B1);

  static Color warnaRole(String role) => switch (role) {
        'karyawan' => karyawan,
        'owner' => owner,
        _ => pelanggan,
      };

  static ThemeData dari(Color warna) => ThemeData(colorSchemeSeed: warna, useMaterial3: true);
}
