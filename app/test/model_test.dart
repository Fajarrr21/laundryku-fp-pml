import 'package:flutter_test/flutter_test.dart';
import 'package:laundryku/features/akun/data/models/alamat_model.dart';
import 'package:laundryku/features/akun/data/models/pengaturan_model.dart';
import 'package:laundryku/features/akun/data/models/pengguna_model.dart';
import 'package:laundryku/features/keuangan/data/models/bahan_model.dart';
import 'package:laundryku/features/keuangan/data/models/layanan_model.dart';

// JSON di bawah meniru bentuk asli dari API (MySQL): boolean 0/1, DECIMAL berupa teks.
void main() {
  test('pengguna dari GET /users/me', () {
    final p = PenggunaModel.fromJson({
      'id_user': 3, 'firebase_uid': 'abc', 'nama': 'Hera', 'email': 'hera@mail.id',
      'no_hp': null, 'role': 'owner', 'poin': 12, 'aktif': 1, 'created_at': '2026-12-09T01:00:00.000Z',
    });
    expect(p.isOwner, isTrue);
    expect(p.aktif, isTrue);
    expect(p.noHp, isNull);
    expect(p.toJson(), {'nama': 'Hera', 'no_hp': null});
  });

  test('alamat bolak-balik JSON', () {
    final json = {'id_alamat': 1, 'id_user': 3, 'label': 'Kos', 'alamat_lengkap': 'Jl. Mawar 1', 'catatan': null};
    final a = AlamatModel.fromJson(json);
    expect(a.label, 'Kos');
    expect(a.toJson(), {'label': 'Kos', 'alamat_lengkap': 'Jl. Mawar 1', 'catatan': null});
  });

  test('pengaturan dari GET /pengaturan', () {
    final p = PengaturanModel.fromJson({'order_per_potongan': 10, 'nominal_potongan': 5000, 'ongkir_dasar': 7000});
    expect(p.ongkirDasar, 7000);
    expect(p.toJson()['order_per_potongan'], 10);
  });

  test('layanan: harga reguler dan express, aktif 0', () {
    final l = LayananModel.fromJson({
      'id_layanan': 1, 'nama_layanan': 'Cuci Setrika', 'satuan': 'kg',
      'harga': 7000, 'harga_express': 10000, 'estimasi_hari': 3, 'aktif': 0,
    });
    expect(l.aktif, isFalse);
    expect(l.hargaUntuk(express: false), 7000);
    expect(l.hargaUntuk(express: true), 10000);
    expect(LayananModel.dariEntity(l).toJson()['aktif'], false);
  });

  test('bahan: DECIMAL berupa teks dan tanda menipis', () {
    final b = BahanModel.fromJson({
      'id_bahan': 2, 'nama_bahan': 'Deterjen', 'satuan': 'kg', 'stok': '1.50', 'stok_minimum': '2.00', 'menipis': 1,
    });
    expect(b.stok, 1.5);
    expect(b.menipis, isTrue);
    expect(b.toJson(), {'nama_bahan': 'Deterjen', 'satuan': 'kg', 'stok_minimum': 2.0});
  });
}
