import 'package:flutter/material.dart';
import '../features/booking/booking_screen.dart';
import '../features/consultations/consultations_screen.dart';
import '../features/home/home_screen.dart';
import '../features/profile/profile_screen.dart';
import '../features/records/records_screen.dart';

class ClinicShell extends StatefulWidget {
  const ClinicShell({
    super.key,
    required this.isArabic,
    required this.onToggleLanguage,
  });

  final bool isArabic;
  final VoidCallback onToggleLanguage;

  @override
  State<ClinicShell> createState() => _ClinicShellState();
}

class _ClinicShellState extends State<ClinicShell> {
  int _index = 0;

  String t(String ar, String en) => widget.isArabic ? ar : en;

  @override
  Widget build(BuildContext context) {
    final titles = [
      t('عيادة الحكيم للأسنان', 'Al-Hakeem Dental'),
      t('حجز موعد', 'Book Appointment'),
      t('الاستشارات عن بُعد', 'Tele-Consultations'),
      t('ملفي والفواتير', 'Records & Billing'),
      t('حسابي', 'Profile'),
    ];

    final pages = [
      HomeScreen(
        isArabic: widget.isArabic,
        onNavigate: (i) => setState(() => _index = i),
      ),
      BookingScreen(isArabic: widget.isArabic),
      ConsultationsScreen(isArabic: widget.isArabic),
      RecordsScreen(isArabic: widget.isArabic),
      ProfileScreen(
        isArabic: widget.isArabic,
        onToggleLanguage: widget.onToggleLanguage,
      ),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text(titles[_index], style: const TextStyle(fontWeight: FontWeight.w700)),
        actions: [
          TextButton(
            onPressed: widget.onToggleLanguage,
            child: Text(widget.isArabic ? 'EN' : 'عربي'),
          ),
        ],
      ),
      body: pages[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.home_outlined),
            selectedIcon: const Icon(Icons.home),
            label: t('الرئيسية', 'Home'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.calendar_month_outlined),
            selectedIcon: const Icon(Icons.calendar_month),
            label: t('حجز', 'Book'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.chat_bubble_outline),
            selectedIcon: const Icon(Icons.chat_bubble),
            label: t('استشارة', 'Consult'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.folder_outlined),
            selectedIcon: const Icon(Icons.folder),
            label: t('السجل', 'Records'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.person_outline),
            selectedIcon: const Icon(Icons.person),
            label: t('حسابي', 'Profile'),
          ),
        ],
      ),
    );
  }
}
