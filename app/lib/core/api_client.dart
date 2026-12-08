import 'dart:convert';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:http/http.dart' as http;

import 'api.dart';

/// Error dari API, berisi kode status dan pesan dari server.
class ApiException implements Exception {
  ApiException(this.statusCode, this.message);

  final int statusCode;
  final String message;

  @override
  String toString() => message;
}

/// Dipakai semua fitur untuk memanggil API LaundryKu.
/// Token login Firebase dikirim otomatis di header Authorization.
///
/// Contoh di datasource:
///   final data = await api.get('/layanan');
///   await api.post('/booking', {'id_layanan': 1, 'tipe': 'reguler'});
///   await api.upload('/orders/5/items', field: 'foto', filePath: path, fields: {'jenis_item': 'Kemeja'});
class ApiClient {
  ApiClient({http.Client? client, Future<String?> Function()? token})
      : _client = client ?? http.Client(),
        _token = token ?? _tokenFirebase;

  final http.Client _client;
  final Future<String?> Function() _token;

  static Future<String?> _tokenFirebase() async => FirebaseAuth.instance.currentUser?.getIdToken();

  Future<dynamic> get(String path, {Map<String, String>? query}) async =>
      _cek(await _client.get(_uri(path, query), headers: await _headers()));

  Future<dynamic> post(String path, [Object? body]) async =>
      _cek(await _client.post(_uri(path), headers: await _headers(), body: jsonEncode(body ?? {})));

  Future<dynamic> put(String path, [Object? body]) async =>
      _cek(await _client.put(_uri(path), headers: await _headers(), body: jsonEncode(body ?? {})));

  Future<dynamic> delete(String path) async =>
      _cek(await _client.delete(_uri(path), headers: await _headers()));

  /// Kirim satu file (misalnya foto) dengan multipart. [field] harus sama dengan nama di multer backend.
  Future<dynamic> upload(String path,
      {required String field, required String filePath, Map<String, String> fields = const {}}) async {
    final req = http.MultipartRequest('POST', _uri(path))
      ..fields.addAll(fields)
      ..files.add(await http.MultipartFile.fromPath(field, filePath));
    final token = await _token();
    if (token != null) req.headers['Authorization'] = 'Bearer $token';
    return _cek(await http.Response.fromStream(await _client.send(req)));
  }

  Uri _uri(String path, [Map<String, String>? query]) =>
      Uri.parse('$baseUrl$path').replace(queryParameters: query);

  Future<Map<String, String>> _headers() async {
    final token = await _token();
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  dynamic _cek(http.Response res) {
    dynamic data;
    try {
      data = res.body.isEmpty ? null : jsonDecode(res.body);
    } on FormatException {
      data = null; // misalnya halaman error HTML dari Express
    }
    if (res.statusCode >= 200 && res.statusCode < 300) return data;
    final pesan = data is Map && data['error'] != null
        ? data['error'].toString()
        : 'Terjadi kesalahan (kode ${res.statusCode})';
    throw ApiException(res.statusCode, pesan);
  }
}
