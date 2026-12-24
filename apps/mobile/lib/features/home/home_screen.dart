import 'package:flutter/material.dart';
import '../../app/theme.dart';
import '../../core/models/dental_models.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({
    super.key,
    required this.isArabic,
    required this.onNavigate,
  });

  final bool isArabic;
  final void Function(int index) onNavigate;

  String t(String ar, String en) => isArabic ? ar : en;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppTheme.primary,
            borderRadius: BorderRadius.circular(18),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                t('مرحباً خالد، كيف حال ابتسامتك اليوم؟', 'Hello Khalid, how is your smile today?'),
                style: const TextStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 8),
              Text(
                t('موعدك القادم: اليوم الساعة 10:00 مع د. سارة العتيبي', 'Next visit: Today 10:00 AM with Dr. Sara Al-Otaibi'),
                style: TextStyle(color: Colors.white.withValues(alpha: 0.9), fontSize: 14),
              ),
              const SizedBox(height: 16),
              Wrap(
                spacing: 10,
                runSpacing: 8,
                children: [
                  FilledButton.tonal(
                    onPressed: () => onNavigate(1),
                    child: Text(t('احجز موعداً', 'Book Visit')),
                  ),
                  OutlinedButton(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      side: const BorderSide(color: Colors.white70),
                    ),
                    onPressed: () => onNavigate(2),
                    child: Text(t('استشارة عن بُعد', 'Tele-Consult')),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        Text(
          t('الوصول السريع', 'Quick Actions'),
          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppTheme.ink),
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: _QuickCard(
                icon: Icons.calendar_month_outlined,
                label: t('حجز سريع', 'Booking'),
                onTap: () => onNavigate(1),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _QuickCard(
                icon: Icons.chat_bubble_outline,
                label: t('الاستشارات', 'Consults'),
                onTap: () => onNavigate(2),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _QuickCard(
                icon: Icons.folder_shared_outlined,
                label: t('ملفي الصحي', 'Records'),
                onTap: () => onNavigate(3),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        Text(
          t('أطباء العيادة', 'Clinic Specialists'),
          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppTheme.ink),
        ),
        const SizedBox(height: 10),
        ...DemoClinicData.dentists.map(
          (doc) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Card(
              child: ListTile(
                contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                leading: const CircleAvatar(
                  backgroundColor: AppTheme.primarySoft,
                  foregroundColor: AppTheme.primary,
                  child: Icon(Icons.medical_services_outlined),
                ),
                title: Text(isArabic ? doc.nameAr : doc.nameEn, style: const TextStyle(fontWeight: FontWeight.w700)),
                subtitle: Text('${isArabic ? doc.specialtyAr : doc.specialtyEn}\n${isArabic ? doc.branchAr : doc.branchEn}'),
                isThreeLine: true,
                trailing: Text(
                  isArabic ? '${doc.fee.toInt()} ر.س' : 'SAR ${doc.fee.toInt()}',
                  style: const TextStyle(color: AppTheme.primary, fontWeight: FontWeight.w700),
                ),
                onTap: () => onNavigate(1),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _QuickCard extends StatelessWidget {
  const _QuickCard({required this.icon, required this.label, required this.onTap});

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 8),
          child: Column(
            children: [
              Icon(icon, color: AppTheme.primary, size: 26),
              const SizedBox(height: 8),
              Text(label, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
            ],
          ),
        ),
      ),
    );
  }
}
