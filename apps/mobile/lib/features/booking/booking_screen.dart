import 'package:flutter/material.dart';
import '../../app/theme.dart';
import '../../core/models/dental_models.dart';

class BookingScreen extends StatefulWidget {
  const BookingScreen({super.key, required this.isArabic});

  final bool isArabic;

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  String _selectedServiceId = DemoClinicData.services.first.id;
  String _selectedDentistId = DemoClinicData.dentists.first.id;
  String _selectedSlot = DemoClinicData.slots[1];
  String? _confirmedRef;

  String t(String ar, String en) => widget.isArabic ? ar : en;

  @override
  Widget build(BuildContext context) {
    final service = DemoClinicData.services.firstWhere((s) => s.id == _selectedServiceId);
    final dentist = DemoClinicData.dentists.firstWhere((d) => d.id == _selectedDentistId);
    final totalWithVat = service.price * 1.15;

    if (_confirmedRef != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.check_circle, color: AppTheme.success, size: 54),
                  const SizedBox(height: 12),
                  Text(
                    t('تم تأكيد طلب الحجز', 'Booking Request Confirmed'),
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 6),
                  Text('${t('رقم المرجع:', 'Reference:')} $_confirmedRef'),
                  const SizedBox(height: 6),
                  Text('${widget.isArabic ? dentist.nameAr : dentist.nameEn} • $_selectedSlot'),
                  const SizedBox(height: 18),
                  FilledButton(
                    onPressed: () => setState(() => _confirmedRef = null),
                    child: Text(t('حجز موعد جديد', 'Book Another')),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(t('1. اختر الخدمة', '1. Select Service'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
        const SizedBox(height: 8),
        ...DemoClinicData.services.map(
          (srv) => Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Card(
              color: srv.id == _selectedServiceId ? AppTheme.primarySoft : AppTheme.surface,
              child: ListTile(
                title: Text(widget.isArabic ? srv.nameAr : srv.nameEn, style: const TextStyle(fontWeight: FontWeight.w600)),
                subtitle: Text('${srv.durationMinutes} ${t('دقيقة', 'min')}'),
                trailing: Text(
                  widget.isArabic ? '${srv.price.toInt()} ر.س' : 'SAR ${srv.price.toInt()}',
                  style: const TextStyle(color: AppTheme.primary, fontWeight: FontWeight.w700),
                ),
                onTap: () => setState(() => _selectedServiceId = srv.id),
              ),
            ),
          ),
        ),
        const SizedBox(height: 14),
        Text(t('2. اختر الطبيب', '2. Select Dentist'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
        const SizedBox(height: 8),
        DropdownButtonFormField<String>(
          initialValue: _selectedDentistId,
          decoration: const InputDecoration(border: OutlineInputBorder()),
          items: DemoClinicData.dentists
              .map((d) => DropdownMenuItem(value: d.id, child: Text(widget.isArabic ? d.nameAr : d.nameEn)))
              .toList(),
          onChanged: (v) {
            if (v != null) setState(() => _selectedDentistId = v);
          },
        ),
        const SizedBox(height: 16),
        Text(t('3. اختر الوقت المتاح', '3. Pick Time Slot'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: DemoClinicData.slots
              .map(
                (slot) => ChoiceChip(
                  label: Text(slot),
                  selected: _selectedSlot == slot,
                  onSelected: (_) => setState(() => _selectedSlot = slot),
                ),
              )
              .toList(),
        ),
        const SizedBox(height: 20),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(t('التكلفة شاملة ضريبة 15%', 'Total incl. 15% VAT')),
                    Text(
                      widget.isArabic
                          ? '${totalWithVat.toStringAsFixed(2)} ر.س'
                          : 'SAR ${totalWithVat.toStringAsFixed(2)}',
                      style: const TextStyle(fontWeight: FontWeight.w700, color: AppTheme.primary, fontSize: 16),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed: () {
                      setState(() {
                        _confirmedRef = 'APT-2026-${1000 + DateTime.now().millisecond}';
                      });
                    },
                    child: Text(t('تأكيد الحجز الآن', 'Confirm Booking')),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
