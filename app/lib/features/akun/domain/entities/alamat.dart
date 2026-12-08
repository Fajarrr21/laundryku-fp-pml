import 'package:equatable/equatable.dart';

class Alamat extends Equatable {
  const Alamat({this.idAlamat, this.label, required this.alamatLengkap, this.catatan});

  final int? idAlamat; // null kalau belum disimpan
  final String? label; // misalnya Rumah, Kos, Kantor
  final String alamatLengkap;
  final String? catatan; // patokan lokasi

  @override
  List<Object?> get props => [idAlamat, label, alamatLengkap, catatan];
}
