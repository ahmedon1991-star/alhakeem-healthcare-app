import 'package:flutter/material.dart';

class AppTheme {
  static const Color primary = Color(0xFF0B6E69);
  static const Color primarySoft = Color(0xFFE3F2F0);
  static const Color background = Color(0xFFF4F7F6);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color ink = Color(0xFF132421);
  static const Color muted = Color(0xFF6B817D);
  static const Color border = Color(0xFFDDE6E4);
  static const Color warn = Color(0xFFB56D00);
  static const Color warnSoft = Color(0xFFFDF4E3);
  static const Color danger = Color(0xFFBE3434);
  static const Color dangerSoft = Color(0xFFFBECEC);
  static const Color success = Color(0xFF1A7A4C);
  static const Color successSoft = Color(0xFFE8F6EE);

  static ThemeData light() {
    final scheme = ColorScheme.fromSeed(
      seedColor: primary,
      primary: primary,
      surface: surface,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: background,
      appBarTheme: const AppBarTheme(
        backgroundColor: surface,
        foregroundColor: ink,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: border),
        ),
        margin: EdgeInsets.zero,
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: primary,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(10),
          ),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surface,
        indicatorColor: primarySoft,
        labelTextStyle: WidgetStateProperty.all(
          const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
        ),
      ),
    );
  }
}
