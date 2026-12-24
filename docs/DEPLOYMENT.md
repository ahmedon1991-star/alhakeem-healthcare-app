# دليل النشر والأمان | Deployment & Security Guide

## 1. المتطلبات قبل الإنتاج
- تفعيل **HTTPS / TLS** خلف Reverse Proxy (مثل Nginx أو Caddy أو Cloudflare).
- تحويل المستودع إلى **Private** قبل رفع أي بيانات حقيقية أو إعدادات داخلية.
- إنشاء مفاتيح عشوائية طويلة (64 بايت على الأقل) لكل من `JWT_ACCESS_SECRET` و `JWT_REFRESH_SECRET`:
  ```bash
  openssl rand -hex 48
  ```
- تغيير جميع كلمات المرور الافتراضية وحذف حسابات التجربة أو عدم تشغيل `prisma:seed` في الإنتاج.

## 2. نشر الحاويات عبر Docker Compose
```bash
cp .env.example .env
# قم بتحرير .env بقيم الإنتاج
docker compose up --build -d
docker compose exec api npx prisma migrate deploy
```

## 3. النسخ الاحتياطي لقاعدة البيانات
```bash
docker compose exec postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > backup_$(date +%Y%m%d).sql
```

## 4. الامتثال وحماية البيانات الصحية (السعودية)
- الالتزام بنظام حماية البيانات الشخصية السعودي (**PDPL**) وتوجيهات **SDAIA**.
- تشفير النسخ الاحتياطية وتحديد صلاحيات الوصول بأقل امتياز (`Least Privilege`).
- عدم تخزين مفاتيح API أو شهادات التوقيع داخل Git مطلقاً.
- إعداد سياسة احتفاظ بالبيانات وتدقيق دوري لسجلات `AuditLog`.
- عند ربط الفوترة الإلكترونية مستقبلاً، أضف تكامل المرحلة الثانية لهيئة الزكاة والضريبة والجمارك (**ZATCA Phase 2**).
