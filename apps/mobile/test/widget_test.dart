import 'package:alhakeem_dental_mobile/app/app.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('launches Al-Hakeem Dental app and navigates tabs', (tester) async {
    await tester.pumpWidget(const AlHakeemDentalApp());

    expect(find.text('عيادة الحكيم للأسنان'), findsOneWidget);
    expect(find.text('أطباء العيادة'), findsOneWidget);

    await tester.tap(find.text('حجز'));
    await tester.pumpAndSettle();
    expect(find.text('1. اختر الخدمة'), findsOneWidget);

    await tester.tap(find.text('EN'));
    await tester.pumpAndSettle();
    expect(find.text('1. Select Service'), findsOneWidget);
  });
}
