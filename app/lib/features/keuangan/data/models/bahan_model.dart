import '../../../../core/json.dart';
import '../../domain/entities/bahan.dart';

class BahanModel extends Bahan {
  const BahanModel({super.idBahan, required super.namaBahan, required super.satuan, super.stok, required super.stokMinimum});

  factory BahanModel.fromJson(Map<String, dynamic> json) => BahanModel(
        idBahan: jsonInt(json['id_bahan']),
        namaBahan: json['nama_bahan'] as String,
        satuan: json['satuan'] as String,
        stok: jsonDouble(json['stok'] ?? 0),
        stokMinimum: jsonDouble(json['stok_minimum']),
      );

  /// Body untuk POST /bahan dan PUT /bahan/:id. Stok diubah lewat POST /bahan/:id/stok.
  Map<String, dynamic> toJson() => {'nama_bahan': namaBahan, 'satuan': satuan, 'stok_minimum': stokMinimum};
}
