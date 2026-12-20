# HarborStack API

REST API بسيط لإدارة الـ crews والـ shifts، مبني بـ Express مع تخزين بالذاكرة.

## التشغيل

```bash
npm install
cp .env.example .env
npm run dev
```

السيرفر بيشتغل على المنفذ المحدد بـ `PORT` داخل `.env` (الافتراضي `3000`).

## أمثلة URL

- `GET http://localhost:3000/api/v1/crews`
- `GET http://localhost:3000/api/v1/shifts`

## الـ Endpoints

لكل مورد (`crews` و`shifts`):

| Method | Path | الوصف |
|--------|------|-------|
| GET | `/api/v1/<resource>` | قائمة كاملة |
| GET | `/api/v1/<resource>/:id` | عنصر واحد (404 إذا مش موجود) |
| POST | `/api/v1/<resource>` | إضافة (201) |
| PUT | `/api/v1/<resource>/:id` | استبدال كامل (404 إذا مش موجود) |
| DELETE | `/api/v1/<resource>/:id` | حذف (404 إذا مش موجود) |

## قاعدة توليد الـ IDs

الـ id رقمي بيزيد تلقائياً: عند بدء السيرفر بنحسب أكبر id موجود بالبيانات الأولية ونضيف عليه 1 (`nextCrewId` و`nextShiftId`). كل عنصر جديد بياخد الرقم التالي، وما بنعيد استخدام id تبع عنصر انحذف.

## Logging

Middleware مخصص (`requestLogger`) مسجّل بـ `app.use(...)` قبل كل المسارات، وبيطبع لكل طلب:

```
[2026-12-20T10:15:30.123Z] GET /api/v1/crews - ::1
```

الطابع الزمني، طريقة HTTP، المسار (`req.originalUrl`)، وIP العميل.

## ملاحظات

- البيانات بالذاكرة فقط، وبترجع للقيم الأولية من `data.js` عند إعادة تشغيل السيرفر.
- ما في PATCH، بس GET و POST و PUT و DELETE.

## الهيكل

```
harborstack-api/
├── app.js
├── data.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```
