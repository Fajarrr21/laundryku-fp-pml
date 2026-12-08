import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:laundryku/core/app_router.dart';
import 'package:laundryku/core/tema.dart';

void main() {
  testWidgets('halaman awal sesuai role', (tester) async {
    await tester.pumpWidget(MaterialApp(home: halamanAwal('owner')));
    expect(find.text('Dashboard'), findsOneWidget);
    await tester.pumpWidget(MaterialApp(home: halamanAwal('karyawan')));
    expect(find.text('Tugas Hari Ini'), findsOneWidget);
    await tester.pumpWidget(MaterialApp(home: halamanAwal('pelanggan')));
    expect(find.text('Beranda'), findsOneWidget);
  });

  test('warna per role', () {
    expect(Tema.warnaRole('owner'), Tema.owner);
    expect(Tema.warnaRole('karyawan'), Tema.karyawan);
    expect(Tema.warnaRole('pelanggan'), Tema.pelanggan);
  });
}
