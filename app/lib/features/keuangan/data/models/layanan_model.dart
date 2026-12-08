import '../../../../core/json.dart';
import '../../domain/entities/layanan.dart';

class LayananModel extends Layanan {
  const LayananModel({
    super.idLayanan,
    required super.namaLayanan,
    required super.satuan,
    required super.harga,
    required super.hargaExpress,
    required super.estimasiHari,
    super.aktif,
  });

  factory LayananModel.fromJson(Map<String, dynamic> json) => LayananModel(
        idLayanan: jsonInt(json['id_layanan']),
        namaLayanan: json['nama_layanan'] as String,
        satuan: json['satuan'] as String,
        harga: jsonInt(json['harga']),
        hargaExpress: jsonInt(json['harga_express']),
        estimasiHari: jsonInt(json['estimasi_hari']),
        aktif: jsonBool(json['aktif'] ?? 1),
      );

  factory LayananModel.dariEntity(Layanan l) => LayananModel(
        idLayanan: l.idLayanan,
        namaLayanan: l.namaLayanan,
        satuan: l.satuan,
        harga: l.harga,
        hargaExpress: l.hargaExpress,
        estimasiHari: l.estimasiHari,
        aktif: l.aktif,
      );

  /// Body untuk POST /layanan dan PUT /layanan/:id.
  Map<String, dynamic> toJson() => {
        'nama_layanan': namaLayanan,
        'satuan': satuan,
        'harga': harga,
        'harga_express': hargaExpress,
        'estimasi_hari': estimasiHari,
        'aktif': aktif,
      };
}
