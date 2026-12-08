import '../../../../core/json.dart';
import '../../domain/entities/alamat.dart';

class AlamatModel extends Alamat {
  const AlamatModel({super.idAlamat, super.label, required super.alamatLengkap, super.catatan});

  factory AlamatModel.fromJson(Map<String, dynamic> json) => AlamatModel(
        idAlamat: jsonInt(json['id_alamat']),
        label: json['label'] as String?,
        alamatLengkap: json['alamat_lengkap'] as String,
        catatan: json['catatan'] as String?,
      );

  factory AlamatModel.dariEntity(Alamat a) =>
      AlamatModel(idAlamat: a.idAlamat, label: a.label, alamatLengkap: a.alamatLengkap, catatan: a.catatan);

  /// Body untuk POST /alamat dan PUT /alamat/:id.
  Map<String, dynamic> toJson() => {'label': label, 'alamat_lengkap': alamatLengkap, 'catatan': catatan};
}
