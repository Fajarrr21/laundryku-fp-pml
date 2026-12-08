import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:laundryku/core/api_client.dart';

void main() {
  test('mengirim token dan membaca JSON', () async {
    late http.Request diterima;
    final api = ApiClient(
      token: () async => 'abc',
      client: MockClient((req) async {
        diterima = req;
        return http.Response(jsonEncode([{'id_layanan': 1}]), 200);
      }),
    );
    final data = await api.get('/layanan', query: {'aktif': '1'});
    expect(data, [{'id_layanan': 1}]);
    expect(diterima.headers['Authorization'], 'Bearer abc');
    expect(diterima.url.path, '/api/layanan');
    expect(diterima.url.queryParameters['aktif'], '1');
  });

  test('tanpa login tidak mengirim header Authorization', () async {
    late http.Request diterima;
    final api = ApiClient(
      token: () async => null,
      client: MockClient((req) async {
        diterima = req;
        return http.Response('{}', 200);
      }),
    );
    await api.post('/users', {'nama': 'Hera'});
    expect(diterima.headers.containsKey('Authorization'), isFalse);
    expect(jsonDecode(diterima.body), {'nama': 'Hera'});
  });

  test('error dari server jadi ApiException dengan pesan server', () async {
    final api = ApiClient(
      token: () async => null,
      client: MockClient((_) async => http.Response('{"error":"Tidak punya akses"}', 403)),
    );
    expect(() => api.get('/laporan'),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'kode', 403).having((e) => e.message, 'pesan', 'Tidak punya akses')));
  });

  test('halaman error HTML tetap jadi ApiException', () async {
    final api = ApiClient(
      token: () async => null,
      client: MockClient((_) async => http.Response('<pre>Cannot GET /api/users/me</pre>', 404)),
    );
    expect(() => api.get('/users/me'), throwsA(isA<ApiException>().having((e) => e.statusCode, 'kode', 404)));
  });
}
