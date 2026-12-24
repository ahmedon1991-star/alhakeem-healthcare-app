class DentalServiceModel {
  const DentalServiceModel({
    required this.id,
    required this.nameAr,
    required this.nameEn,
    required this.durationMinutes,
    required this.price,
  });

  final String id;
  final String nameAr;
  final String nameEn;
  final int durationMinutes;
  final double price;
}

class DentistModel {
  const DentistModel({
    required this.id,
    required this.nameAr,
    required this.nameEn,
    required this.specialtyAr,
    required this.specialtyEn,
    required this.branchAr,
    required this.branchEn,
    required this.fee,
  });

  final String id;
  final String nameAr;
  final String nameEn;
  final String specialtyAr;
  final String specialtyEn;
  final String branchAr;
  final String branchEn;
  final double fee;
}

class ConsultationMessageModel {
  const ConsultationMessageModel({
    required this.fromPatient,
    required this.author,
    required this.body,
    required this.time,
  });

  final bool fromPatient;
  final String author;
  final String body;
  final String time;
}

class DemoClinicData {
  static const List<DentalServiceModel> services = [
    DentalServiceModel(id: 'srv-1', nameAr: 'كشف واستشارة مع أشعة', nameEn: 'Checkup & X-Ray', durationMinutes: 30, price: 150),
    DentalServiceModel(id: 'srv-2', nameAr: 'تنظيف الأسنان وإزالة الجير', nameEn: 'Scaling & Polishing', durationMinutes: 45, price: 300),
    DentalServiceModel(id: 'srv-3', nameAr: 'حشوة تجميلية بيضاء', nameEn: 'Composite Filling', durationMinutes: 45, price: 350),
    DentalServiceModel(id: 'srv-4', nameAr: 'علاج عصب ضرس', nameEn: 'Root Canal Therapy', durationMinutes: 60, price: 950),
    DentalServiceModel(id: 'srv-5', nameAr: 'تبييض بالليزر (Zoom)', nameEn: 'Zoom Whitening', durationMinutes: 60, price: 1200),
  ];

  static const List<DentistModel> dentists = [
    DentistModel(
      id: 'den-1',
      nameAr: 'د. سارة العتيبي',
      nameEn: 'Dr. Sara Al-Otaibi',
      specialtyAr: 'تجميل الأسنان والتركيبات',
      specialtyEn: 'Cosmetic & Prosthodontics',
      branchAr: 'فرع العليا - الرياض',
      branchEn: 'Olaya Branch - Riyadh',
      fee: 200,
    ),
    DentistModel(
      id: 'den-2',
      nameAr: 'د. عمر الشهري',
      nameEn: 'Dr. Omar Al-Shehri',
      specialtyAr: 'علاج الجذور والأعصاب',
      specialtyEn: 'Endodontics',
      branchAr: 'فرع العليا - الرياض',
      branchEn: 'Olaya Branch - Riyadh',
      fee: 180,
    ),
    DentistModel(
      id: 'den-3',
      nameAr: 'د. ريم الحربي',
      nameEn: 'Dr. Reem Al-Harbi',
      specialtyAr: 'تقويم الأسنان والأطفال',
      specialtyEn: 'Orthodontics & Pediatric',
      branchAr: 'فرع الياسمين - الرياض',
      branchEn: 'Al-Yasmin Branch - Riyadh',
      fee: 220,
    ),
  ];

  static const List<String> slots = ['09:30', '10:30', '11:30', '13:00', '14:30', '16:00'];
}
