import 'package:equatable/equatable.dart';

/// Bahan habis pakai seperti deterjen dan pewangi.
class Bahan extends Equatable {
  const Bahan({this.idBahan, required this.namaBahan, required this.satuan, this.stok = 0, required this.stokMinimum});

  final int? idBahan;
  final String namaBahan;
  final String satuan; // kg, liter, pcs
  final double stok;
  final double stokMinimum;

  bool get menipis => stok < stokMinimum;

  @override
  List<Object?> get props => [idBahan, namaBahan, satuan, stok, stokMinimum];
}
