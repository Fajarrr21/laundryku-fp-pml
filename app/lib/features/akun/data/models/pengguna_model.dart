import '../../../../core/json.dart';
import '../../domain/entities/pengguna.dart';

class PenggunaModel extends Pengguna {
  const PenggunaModel({
    required super.idUser,
    required super.nama,
    required super.email,
    super.noHp,
    required super.role,
    required super.poin,
    required super.aktif,
  });

  factory PenggunaModel.fromJson(Map<String, dynamic> json) => PenggunaModel(
        idUser: jsonInt(json['id_user']),
        nama: json['nama'] as String,
        email: json['email'] as String,
        noHp: json['no_hp'] as String?,
        role: json['role'] as String,
        poin: jsonInt(json['poin'] ?? 0),
        aktif: jsonBool(json['aktif'] ?? 1),
      );

  /// Body untuk POST /users dan PUT /users/me. Role dan poin tidak dikirim karena diatur server.
  Map<String, dynamic> toJson() => {'nama': nama, 'no_hp': noHp};
}
