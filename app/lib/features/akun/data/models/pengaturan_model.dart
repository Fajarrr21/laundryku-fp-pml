import '../../../../core/json.dart';
import '../../domain/entities/pengaturan.dart';

class PengaturanModel extends Pengaturan {
  const PengaturanModel({required super.orderPerPotongan, required super.nominalPotongan, required super.ongkirDasar});

  factory PengaturanModel.fromJson(Map<String, dynamic> json) => PengaturanModel(
        orderPerPotongan: jsonInt(json['order_per_potongan']),
        nominalPotongan: jsonInt(json['nominal_potongan']),
        ongkirDasar: jsonInt(json['ongkir_dasar']),
      );

  Map<String, dynamic> toJson() => {
        'order_per_potongan': orderPerPotongan,
        'nominal_potongan': nominalPotongan,
        'ongkir_dasar': ongkirDasar,
      };
}
