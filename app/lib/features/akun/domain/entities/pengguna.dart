import 'package:equatable/equatable.dart';

/// Akun di tabel users. Dinamai Pengguna supaya tidak bentrok dengan User dari firebase_auth.
class Pengguna extends Equatable {
  const Pengguna({
    required this.idUser,
    required this.nama,
    required this.email,
    this.noHp,
    required this.role,
    required this.poin,
    required this.aktif,
  });

  final int idUser;
  final String nama;
  final String email;
  final String? noHp;
  final String role; // pelanggan, karyawan, owner
  final int poin;
  final bool aktif;

  bool get isPelanggan => role == 'pelanggan';
  bool get isKaryawan => role == 'karyawan';
  bool get isOwner => role == 'owner';

  @override
  List<Object?> get props => [idUser, nama, email, noHp, role, poin, aktif];
}
