import 'package:equatable/equatable.dart';

/// Pengaturan usaha yang diatur owner.
class Pengaturan extends Equatable {
  const Pengaturan({required this.orderPerPotongan, required this.nominalPotongan, required this.ongkirDasar});

  final int orderPerPotongan; // berapa order sampai dapat potongan
  final int nominalPotongan; // besar potongan dalam rupiah
  final int ongkirDasar;

  @override
  List<Object?> get props => [orderPerPotongan, nominalPotongan, ongkirDasar];
}
