import 'package:flutter/material.dart';
import '../../app/theme.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({
    super.key,
    required this.isArabic,
    required this.onToggleLanguage,
  });

  final bool isArabic;
  final VoidCallback onToggleLanguage;

  String t(String ar, String en) => isArabic ? ar : en;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                const CircleAvatar(
                  radius: 28,
                  backgroundColor: AppTheme.primary,
                  foregroundColor: Colors.white,
                  child: Text('خ', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
                ),
                const SizedBox(width: 14),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      t('خالد محمد الدوسري', 'Khalid Al-Dosari'),
                      style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 2),
                    const Text('PT-2026-1001 • 0551234567', style: TextStyle(color: AppTheme.muted)),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          color: AppTheme.dangerSoft,
          child: ListTile(
            leading: const Icon(Icons.warning_amber_rounded, color: AppTheme.danger),
            title: Text(t('تنبيه الحساسية الدوائية', 'Allergy Alert'), style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.danger)),
            subtitle: Text(t('حساسية من البنسلين (Penicillin)', 'Allergic to Penicillin')),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.verified_user_outlined, color: AppTheme.primary),
                title: Text(t('التأمين الصحي', 'Insurance')),
                subtitle: Text(t('بوبا العربية • BUPA-991827', 'Bupa Arabia • BUPA-991827')),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.language, color: AppTheme.primary),
                title: Text(t('اللغة (العربية / English)', 'Language (English / العربية)')),
                trailing: Switch(value: !isArabic, onChanged: (_) => onToggleLanguage()),
                onTap: onToggleLanguage,
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.location_on_outlined, color: AppTheme.primary),
                title: Text(t('الفرع الرئيسي', 'Main Branch')),
                subtitle: Text(t('طريق الملك فهد، حي العليا، الرياض', 'King Fahd Rd, Olaya, Riyadh')),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
