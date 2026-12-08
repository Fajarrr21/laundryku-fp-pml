import 'package:flutter_test/flutter_test.dart';
import 'package:laundryku/main.dart';

void main() {
  testWidgets('aplikasi terbuka', (tester) async {
    await tester.pumpWidget(const LaundryKuApp());
    expect(find.text('LaundryKu'), findsOneWidget);
  });
}
