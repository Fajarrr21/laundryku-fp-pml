// MySQL mengirim BOOLEAN sebagai 0/1 dan DECIMAL sebagai teks ("1.50").
// Fungsi ini dipakai semua model saat membaca JSON dari API.

bool jsonBool(dynamic v) => v == true || v == 1 || v == '1';

double jsonDouble(dynamic v) => v is num ? v.toDouble() : double.parse(v.toString());

int jsonInt(dynamic v) => v is int ? v : int.parse(v.toString());
