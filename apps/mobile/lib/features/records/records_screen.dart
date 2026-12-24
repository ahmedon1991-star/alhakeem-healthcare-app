import 'package:flutter/material.dart';
import '../../app/theme.dart';

class RecordsScreen extends StatelessWidget {
  const RecordsScreen({super.key, required this.isArabic});

  final bool isArabic;

  String t(String ar, String en) => isArabic ? ar : en;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(t('خطة العلاج النشطة', 'Active Treatment Plan'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                const SizedBox(height: 6),
                Text(t('ترميم الأضراس الخلفية وتنظيف اللثة (#16, #26, #36)', 'Posterior Restoration & Gum Care (#16, #26, #36)')),
                const SizedBox(height: 12),
                const LinearProgressIndicator(value: 0.5, color: AppTheme.primary, backgroundColor: AppTheme.primarySoft),
                const SizedBox(height: 8),
                Text(t('2 من 4 جلسات مكتملة • التكلفة: 2,450 ر.س', '2 of 4 sessions completed • Cost: SAR 2,450'), style: const TextStyle(color: AppTheme.muted, fontSize: 13)),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const CircleAvatar(
              backgroundColor: AppTheme.primarySoft,
              foregroundColor: AppTheme.primary,
              child: Icon(Icons.medication_outlined),
            ),
            title: Text(t('غسول فم Chlorhexidine 0.12%', 'Chlorhexidine Mouthwash 0.12%'), style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: Text(t('مضمضة مرتين يومياً لمدة 7 أيام • د. سارة العتيبي', 'Rinse twice daily for 7 days • Dr. Sara Al-Otaibi')),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const CircleAvatar(
              backgroundColor: AppTheme.successSoft,
              foregroundColor: AppTheme.success,
              child: Icon(Icons.receipt_long_outlined),
            ),
            title: Text(t('فاتورة #INV-2026-9001', 'Invoice #INV-2026-9001'), style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: Text(t('مدفوعة عبر مدى • شاملة ضريبة 15%', 'Paid via Mada • Incl. 15% VAT')),
            trailing: Text(
              t('690 ر.س', 'SAR 690'),
              style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.success),
            ),
          ),
        ),
      ],
    );
  }
}
