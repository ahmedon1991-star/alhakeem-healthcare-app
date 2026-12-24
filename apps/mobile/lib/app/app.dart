import 'package:flutter/material.dart';
import '../widgets/clinic_shell.dart';
import 'theme.dart';

class AlHakeemDentalApp extends StatefulWidget {
  const AlHakeemDentalApp({super.key});

  @override
  State<AlHakeemDentalApp> createState() => _AlHakeemDentalAppState();
}

class _AlHakeemDentalAppState extends State<AlHakeemDentalApp> {
  bool _isArabic = true;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'عيادة الحكيم لطب الأسنان',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light(),
      home: Directionality(
        textDirection: _isArabic ? TextDirection.rtl : TextDirection.ltr,
        child: ClinicShell(
          isArabic: _isArabic,
          onToggleLanguage: () => setState(() => _isArabic = !_isArabic),
        ),
      ),
    );
  }
}
