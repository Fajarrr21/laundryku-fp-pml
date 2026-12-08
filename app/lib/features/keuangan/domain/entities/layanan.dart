import 'package:equatable/equatable.dart';

/// Layanan laundry dan harganya. Dipakai juga oleh fitur booking dan penerimaan.
class Layanan extends Equatable {
  const Layanan({
    this.idLayanan,
    required this.namaLayanan,
    required this.satuan,
    required this.harga,
    required this.hargaExpress,
    required this.estimasiHari,
    this.aktif = true,
  });

  final int? idLayanan;
  final String namaLayanan;
  final String satuan; // kg atau pcs
  final int harga;
  final int hargaExpress;
  final int estimasiHari;
  final bool aktif;

  /// Harga per satuan sesuai pilihan reguler atau express.
  int hargaUntuk({required bool express}) => express ? hargaExpress : harga;

  @override
  List<Object?> get props => [idLayanan, namaLayanan, satuan, harga, hargaExpress, estimasiHari, aktif];
}
