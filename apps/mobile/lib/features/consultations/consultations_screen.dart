import 'package:flutter/material.dart';
import '../../app/theme.dart';
import '../../core/models/dental_models.dart';

class ConsultationsScreen extends StatefulWidget {
  const ConsultationsScreen({super.key, required this.isArabic});

  final bool isArabic;

  @override
  State<ConsultationsScreen> createState() => _ConsultationsScreenState();
}

class _ConsultationsScreenState extends State<ConsultationsScreen> {
  final TextEditingController _controller = TextEditingController();
  final List<ConsultationMessageModel> _messages = [
    const ConsultationMessageModel(
      fromPatient: true,
      author: 'خالد الدوسري',
      body: 'ألاحظ حساسية خفيفة مع الماء البارد بعد الحشوة الأخيرة، هل هذا طبيعي؟',
      time: '09:42',
    ),
    const ConsultationMessageModel(
      fromPatient: false,
      author: 'د. سارة العتيبي',
      body: 'نعم، حساسية خفيفة خلال 48 ساعة أمر طبيعي. إذا استمر الألم أكثر من 3 أيام يرجى حجز مراجعة.',
      time: '09:58',
    ),
  ];

  String t(String ar, String en) => widget.isArabic ? ar : en;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _send() {
    final text = _controller.text.trim();
    if (text.isEmpty) return;
    setState(() {
      _messages.add(
        ConsultationMessageModel(
          fromPatient: true,
          author: t('خالد الدوسري', 'Khalid Al-Dosari'),
          body: text,
          time: '${DateTime.now().hour.toString().padLeft(2, '0')}:${DateTime.now().minute.toString().padLeft(2, '0')}',
        ),
      );
      _controller.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          width: double.infinity,
          margin: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppTheme.warnSoft,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: const Color(0xFFF2DFB3)),
          ),
          child: Text(
            t(
              'استشارة عن بُعد مفتوحة — للحالات الطارئة الشديدة توجه لأقرب طوارئ.',
              'Open tele-dentistry thread — for severe emergencies visit the nearest ER.',
            ),
            style: const TextStyle(fontSize: 13, color: AppTheme.warn, fontWeight: FontWeight.w600),
          ),
        ),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: _messages.length,
            itemBuilder: (context, idx) {
              final msg = _messages[idx];
              return Align(
                alignment: msg.fromPatient ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart,
                child: Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(12),
                  constraints: const BoxConstraints(maxWidth: 300),
                  decoration: BoxDecoration(
                    color: msg.fromPatient ? AppTheme.primary : AppTheme.surface,
                    borderRadius: BorderRadius.circular(14),
                    border: msg.fromPatient ? null : Border.all(color: AppTheme.border),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        msg.author,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: msg.fromPatient ? Colors.white70 : AppTheme.muted,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        msg.body,
                        style: TextStyle(color: msg.fromPatient ? Colors.white : AppTheme.ink),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        msg.time,
                        style: TextStyle(
                          fontSize: 10,
                          color: msg.fromPatient ? Colors.white60 : AppTheme.muted,
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _controller,
                  decoration: InputDecoration(
                    hintText: t('اكتب استفسارك للطبيب...', 'Write your question...'),
                    filled: true,
                    fillColor: AppTheme.surface,
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                style: IconButton.styleFrom(backgroundColor: AppTheme.primary),
                onPressed: _send,
                icon: const Icon(Icons.send),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
