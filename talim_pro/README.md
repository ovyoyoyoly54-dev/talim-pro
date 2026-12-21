# TA'LIM PRO — o‘quv markazi boshqaruv platformasi

O‘quv markazlari uchun Django platformasi: o‘zbekcha/ruscha interfeys, kurs xonalar, rollar (admin, o‘qituvchi, o‘quvchi, ota-ona), darslar, baho va davomat (tuzatish tarixi bilan), uyga vazifa, to‘lovlar, reyting, jadval va SMS/push bildirishnomalar.

## Muhim eslatma

Bu dastlabki ishlaydigan asos. Real markazda ishga tushirishdan oldin SMS-provayderingiz API formatini `school/sms.py` ichida moslang, HTTPS va zaxira nusxalarini sozlang hamda ruxsatlarni o‘zingizning jarayoningiz bo‘yicha tekshiring. Demo akkauntlar faqat lokal `DEBUG=True` rejimda, har ishga tushganda yangi random parol bilan yaratiladi. SMS sozlanmagan bo‘lsa, tizim SMS yuborilgan deb ko‘rsatmaydi — holat jurnalga yoziladi.

## Windows 10/11 da ishga tushirish

### 1. Kerakli dasturlar
- Python 3.11 yoki 3.12
- PostgreSQL 16 (yoki Docker Desktop)
- VS Code tavsiya etiladi

### 2. Loyihani ochish
ZIP arxivni, masalan, `C:\\Projects\\talim_pro` papkasiga chiqaring va VS Code terminalida shu papkani oching.

### 3. Virtual muhit
```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```
Agar PowerShell skript ishga tushishiga ruxsat bermasa, terminalda `cmd` ochib quyidagidan foydalaning:
```bat
.venv\Scripts\activate.bat
```

### 4. Muhit sozlamalari
```powershell
Copy-Item .env.example .env
```
`DJANGO_DEBUG` ning standart qiymati xavfsizlik uchun `False`: lokal ishlab chiqishda uni `.env` ichida aniq `True` qiling. Lokal ishga tushirish uchun `.env` ichida `DJANGO_DEBUG=True`, `DJANGO_SECURE_SSL_REDIRECT=False`, random `DJANGO_SECRET_KEY` va bo‘sh `DATABASE_URL` qo‘ying. `DJANGO_SECRET_KEY` yaratish: `python -c "import secrets; print(secrets.token_urlsafe(64))"`. PostgreSQL ishlatmoqchi bo‘lsangiz, `DATABASE_URL` ni o‘zingiz yaratgan baza va parolga moslang.

### 5. PostgreSQL (ixtiyoriy Docker usuli)
Docker Desktop ishga tushgach:
```powershell
docker compose up -d db
```
`.env` dagi `POSTGRES_PASSWORD` ni kuchli tasodifiy qiymat bilan to‘ldiring; `docker-compose.yml` web xizmatida `DATABASE_URL` ni avtomatik ravishda ichki `db` xizmatiga yo‘naltiradi.
`docker compose up -d db` dan keyin Django’ni host’dan `runserver` bilan ishga tushirsangiz, `.env` dagi `DATABASE_URL` ni `postgresql://talimpro:<sizning-parolingiz>@localhost:5432/talimpro` ko‘rinishida qo‘lda kiriting. To‘liq `docker compose up` ishlatilganda `DATABASE_URL` ni bo‘sh qoldiring, Compose web container’ni ichki `db` manziliga ulaydi. `POSTGRES_PASSWORD` va URL ichidagi parol bir xil bo‘lishi kerak.

### 6. Bazani tayyorlash va sinov ma'lumotlari
```powershell
python manage.py migrate
python manage.py seed_demo
python manage.py test
python manage.py runserver
```
Lokal `.env` uchun `DJANGO_DEBUG=True` va xavfsiz random `DJANGO_SECRET_KEY` ishlating. `seed_demo` har ishga tushirilganda tasodifiy parol yaratadi va uni faqat terminalda ko‘rsatadi. Docker production entrypoint bu buyruqni chaqirmaydi.
Brauzerda `http://127.0.0.1:8000/` manzilini oching.

Demo loginlar: `admin_demo`, `teacher_demo`, `student_demo`, `parent_demo`. Buyruq yaratgan tasodifiy parol terminalda bir marta ko‘rsatiladi. U lokal sinov uchun; `DEBUG=False` bo‘lganda `seed_demo` xatolik bilan to‘xtaydi. Production administratorini `createsuperuser` orqali yarating.

## Asosiy funksiyalar
- To‘rtta rol va autentifikatsiya
- O‘qituvchi faqat o‘ziga biriktirilgan dars/guruhlar bilan ishlaydi
- Kurs xonalar (o‘quv guruhlari): soni cheklanmagan; xohlasangiz `MAX_STUDY_GROUPS` bilan cheklang. Har rol faqat o‘z xonasini ko‘radi, admin hammasini boshqaradi
- Dars jurnali: butun sinf davomati, baho va davomatni tuzatish; baho o‘zgarishlari jurnalda saqlanadi
- 0–10 baho, 8 dan past baho uchun kamida bitta sabab
- Bir nechta sabab, izoh va davomat
- O‘rtacha/jami ball reytingi
- Dars jadvali
- Ota-onaga SMS adapteri va SMS yuborish jurnali
- Telefon OTP orqali parol tiklash; akkaunt yopishda OTP’dan keyin login va joriy parolni qayta tasdiqlash
- Uzbek tilidagi boshqaruv markazi; boshqaruv havolalari bir xil admin bosh sahifasiga olib boradi

## Tarjimalar (o‘zbekcha interfeys)

Boshqaruv paneli, forma yorliqlari va xato xabarlari to‘liq o‘zbekcha ko‘rinishi uchun loyihada o‘z tarjima katalogi mavjud:

- `locale/uz/LC_MESSAGES/django.po` — tarjimalar manbasi. Django bilan keladigan `uz` katalogi to‘liq emas (ko‘p matn inglizcha qoladi), shuning uchun bu fayl `settings.LOCALE_PATHS` orqali uning ustidan yoziladi.
- `locale/uz/LC_MESSAGES/django.mo` — Django o‘qiydigan yig‘ilgan katalog.

`django.po` ni tahrirlagandan so‘ng `.mo` faylni qayta yig‘ing (gettext/`msgfmt` talab qilinmaydi):
```powershell
python tools\po2mo.py locale\uz\LC_MESSAGES\django.po
```
Linux/macOS’da: `python tools/po2mo.py locale/uz/LC_MESSAGES/django.po`.

`locale/uz/LC_MESSAGES/djangojs.po` / `djangojs.mo` — boshqaruv panelining JavaScript
matnlari (masalan, o‘qituvchilarni tanlash vidjetidagi “Tanlash”, “Barcha … ni tanlash”,
ro‘yxat filtri). Bu katalog ham xuddi shunday yig‘iladi:
```powershell
python tools\po2mo.py locale\uz\LC_MESSAGES\djangojs.po
```

Model maydonlarining yorliqlari (`verbose_name`) kod ichida o‘zbekcha berilgan. Ruxsat (permission) nomlari esa Django ularni yaratgandan keyin `school/signals.py` dagi `post_migrate` signali orqali o‘zbekchaga o‘giriladi — `python manage.py migrate` dan keyin avtomatik ishlaydi.

## Boshqaruv paneli dizayni

`/admin/` sahifalari TA’LIM PRO uslubida bezatilgan. Ko‘rinishni o‘zgartirish uchun quyidagi fayllarga qarang:

- `templates/admin/base_site.html` — umumiy karkas. Tema CSS fayllari shu yerda, Django’ning
  o‘z CSS’laridan (changelists, widgets, login, responsive) **keyin** yuklanadi; shuning uchun
  uslublar ularning ustidan yoziladi.
- `templates/admin/nav_sidebar.html` — chapdagi doimiy navigatsiya: brend, bo‘lim qidiruvi,
  model ro‘yxati va foydalanuvchi bloki. Navigatsiya `position: sticky` bilan chapda qotib turadi.
- `templates/admin/index.html` — boshqaruv paneli bosh sahifasi: tanishtiruv kartasi va
  bo‘limlar to‘ri.
- `templates/admin/change_list.html`, `change_form.html`, `search_form.html`,
  `pagination.html` — ro‘yxat/forma sahifalarining sarlavhasi, qidiruv maydoni va
  o‘zbekcha hisoblagichlari.
- `static/school/admin-theme.css` — umumiy tema (tepa panel, non yo‘llari, jadval, filtr paneli,
  forma elementlari, xabarlar, kirish sahifasi, mobil moslashuv).
- `static/school/admin.css` — faqat bosh sahifa kompozitsiyasi (hero va kartalar).

Yangi model qo‘shsangiz, uning ikonkasi `templates/admin/includes/tp_model_icon.html` da
`model_name` bo‘yicha tanlanadi; ro‘yxatga yangi bo‘lim qo‘shilsa, shu faylga bitta shart qo‘shing.


## SMS integratsiyasi
`.env` da quyidagilarni to‘ldiring:
```env
SMS_API_URL=https://sms-provider.example/api/send
SMS_API_TOKEN=provider-token
SMS_SENDER=TalimPro
```
Bu umumiy JSON adapteri (`to`, `message`, `sender`) va Bearer token ishlatadi. SMS provayderingizning hujjatiga qarab `school/sms.py` dagi request qismini moslang. Haqiqiy provayderdan test raqamiga sinov yubormasdan turib, SMS ishlashini tasdiqlamang.

Parol tiklash va akkauntni yopish ham shu `SMS_API_URL`, `SMS_API_TOKEN`, `SMS_SENDER` sozlamalaridan foydalanadi. SMS adapteri `to`, `message`, `sender` maydonlarini yuboradi; provayderning haqiqiy API formatiga moslab tekshirilmaguncha OTP SMS ishlaydi deb bo‘lmaydi. OTP 10 daqiqa amal qiladi, 5 ta noto‘g‘ri urinishdan keyin bekor bo‘ladi; kod SMS jurnalida saqlanmaydi. Akkaunt yopishda SMS kodi bilan birga ayni hisob login va paroli ham tekshiriladi; ta’lim tarixi o‘chirilmaydi.

### Render’da administrator va tizimga kirish

Foydalanuvchilar dashboard’i `/dashboard/`, kirish sahifasi `/login/`. Render Shell obunada mavjud bo‘lmasa, dastlabki administratorni bir martalik server environment sozlamalari orqali yarating:

1. Render Dashboard → Web Service → **Environment** bo‘limiga `DJANGO_ADMIN_USERNAME`, `DJANGO_ADMIN_PASSWORD` va ixtiyoriy `DJANGO_ADMIN_EMAIL` kiriting. Parol uzun va taxmin qilish qiyin bo‘lsin; uni faqat Render Environment’da saqlang.
2. Loyiha Dockerfile orqali deploy qilinsa, start command avval migratsiyani, keyin `ensure_admin` buyrug‘ini bajaradi. Agar native Python service ishlatilsa, **Start Command**’ni quyidagicha sozlang:

```sh
python manage.py migrate --noinput && python manage.py createcachetable && python manage.py ensure_admin && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers ${WEB_CONCURRENCY:-3}
```

3. Deploy muvaffaqiyatli bo‘lib, `/login/` orqali kirganingizdan so‘ng Render Environment’dan `DJANGO_ADMIN_PASSWORD` (shuningdek `DJANGO_ADMIN_USERNAME`, `DJANGO_ADMIN_EMAIL`) qiymatlarini o‘chirib, service’ni qayta deploy qiling. Yaratilgan admin hisobi bazada saqlanadi; keyingi restart’da parol qayta o‘rnatilmaydi.

`ensure_admin` buyrug‘i `DEBUG=False` bo‘lganda ishlaydi. Username allaqachon superuser bo‘lsa, parol o‘zgartirilmaydi; username band bo‘lib, superuser bo‘lmasa, buyruq xato bilan to‘xtaydi. Shuning uchun yangi, noyob username tanlang. Parolni kod yoki GitHub’ga yozmang; umumiy admin paroli yoki yashirin backdoor yo‘q.

Render’dagi ma’lumotlar bazasi PostgreSQL bo‘lsin: shu hududdagi Render PostgreSQL bazasining internal URL manzilini `DATABASE_URL` qilib Environment bo‘limiga kiriting. `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS` va `DJANGO_CSRF_TRUSTED_ORIGINS` qiymatlarini service’ning haqiqiy `onrender.com` manzili yoki bog‘langan domeniga moslang; `PUBLIC_SITE_URL` uchun HTTPS public root manzilini kiriting. Barcha maxfiy qiymatlarni Render Environment’da saqlang.

Agar sayt yuklanishidan oldin brauzerning o‘z popup oynasi chiqsa, bu Django’ning `/login/` sahifasi emas. Render service public **Web Service** ekanini va Render tomondagi himoya sozlamalarini tekshiring; Django kodi service tashqarisidagi HTTP Basic Auth’ni olib tashlay olmaydi.

## Ishlab chiqarish muhiti

Production muhitida demo ma'lumotlarini yaratmaymiz. Docker entrypoint faqat migratsiyalarni qo‘llaydi; `seed_demo` esa `DEBUG=False` bo‘lganda ishlashdan bosh tortadi.

### Saytni serverga chiqarish

Loyiha Docker orqali Django + PostgreSQL sifatida ishga tushadi. `.env.example` ni `.env` ga ko‘chiring va quyidagi qiymatlarni haqiqiy hosting/domain ma'lumotlari bilan to‘ldiring. Domen yoki hosting hali tanlanmagan bo‘lsa, misol domen qo‘ymang; deploy bosqichini kuting.

```env
DJANGO_SECRET_KEY=<kamida 50 belgili random maxfiy qiymat>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=<haqiqiy-domen>,<www-domen-bo‘lsa>
DJANGO_CSRF_TRUSTED_ORIGINS=https://<haqiqiy-domen>,https://<www-domen-bo‘lsa>
PUBLIC_SITE_URL=https://<haqiqiy-domen>
DJANGO_SECURE_SSL_REDIRECT=True
POSTGRES_PASSWORD=<kuchli-va-url-uchun-xavfsiz-parol>
DATABASE_SSL_REQUIRE=False
SMS_API_URL=
SMS_API_TOKEN=
SMS_SENDER=
```

`DJANGO_SECRET_KEY` hosil qilish. Quyidagi placeholder qiymatlarni aynan ko‘chirmang; burchak qavs ichidagi qismlarni domen/hosting bergan haqiqiy qiymatlar bilan almashtiring. Domen host qiymatida port yoki protokol yozmang.

```powershell
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

`DATABASE_SSL_REQUIRE=False` Docker Compose ichidagi PostgreSQL uchun. Tashqi boshqariladigan PostgreSQL ishlatilsa, `DATABASE_URL` ni provayder bergan manzilga o‘rnating va provayder TLS talab qilsa `DATABASE_SSL_REQUIRE=True` qo‘ying.

Ixtiyoriy qiymatlar: `SMS_API_URL`, `SMS_API_TOKEN`, `SMS_SENDER`; hosting portni o‘zi bersa `PORT`, worker sonini sozlash uchun `WEB_CONCURRENCY`.

Deploy bosqichlari:

1. Domenni hostingga yo‘naltiring va TLS sertifikat / reverse proxy sozlang. Proxy `X-Forwarded-Proto: https` yuborsin.
2. `.env` faylini hosting serverida yarating. U `.gitignore` va `.dockerignore` bilan Git hamda image build kontekstidan chiqarilgan.
3. Loyihani serverga olib chiqing va quyidagini bajaring:

```powershell
docker compose up --build -d
```

4. Birinchi administratorni `docker compose exec web python manage.py createsuperuser` bilan yarating. Migratsiyalar app ishga tushganda avtomatik bajariladi; production muhitida `makemigrations` ishlatmang.
5. Hosting firewall’da faqat zarur web portlarni oching. PostgreSQL porti Compose’da `127.0.0.1` ga bog‘langan, ma'lumotlar volume’da qoladi; kunlik zaxira nusxa `backup` xizmati orqali `talimpro_backups` volume’iga yoziladi (oxirgi `BACKUP_KEEP_DAYS` kun).
6. Sayt ishlagach, `/robots.txt` va `/sitemap.xml` ni brauzerda tekshiring.

### Google Search Console

1. Google Search Console’da domen property (DNS TXT orqali) yoki URL-prefix property yarating.
2. Google bergan TXT/meta/HTML tekshiruv qiymatini o‘zingizning domeningizga joylashtirib tasdiqlang; tekshiruv qiymatini GitHub’ga qo‘ymang.
3. Property tasdiqlangach, `https://<haqiqiy-domen>/sitemap.xml` manzilini Sitemaps bo‘limida yuboring.
4. URL Inspection bilan faqat bosh sahifa indeksga yaroqliligini tekshiring. Sitemap’da faqat ommaviy bosh sahifa bor; login, dashboard, baholar, reyting, jadval va profillar robots hamda `noindex` bilan cheklanadi.

Google saytingizni albatta crawl yoki indeks qilishini kafolatlamaydi; natija uning tekshiruv va indeks siyosatiga bog‘liq.

### PWA va APK

Ommaviy bosh sahifa title, description, canonical va Open Graph metama'lumotlariga ega. `robots.txt` faqat bosh sahifani sitemap’ga kiritadi; indexlash uchun haqiqiy domenli HTTPS URL kerak.

Sayt telefon ekraniga moslashadi va qo‘llab-quvvatlanadigan brauzerlarda o‘rnatiladigan PWA sifatida ishlaydi. Internet bo‘lmaganda faqat offline ma'lumot sahifasi ko‘rsatiladi; baho, davomat va boshqa kirilgan sahifalar keshga yozilmaydi.

Android Studio loyihasi `android/` papkasida. Hozircha `siteUrl=https://example.com` namuna qiymati; APK yig‘ishdan oldin uni hostingga chiqqan haqiqiy HTTPS domen bilan almashtiring. Hosting va domen tayyor bo‘lmaguncha APK ishlaydi deb bo‘lmaydi. Repository’da Gradle Wrapper (`gradlew`) yo‘q; Android Studio’da Gradle 8.13 va JDK 17 bilan sync/build qiling yoki loyiha uchun wrapper yarating. Android SDK Platform 36 kerak. **Build → Build Bundle(s) / APK(s) → Build APK(s)** ni tanlang. APK hosted Django saytiga ulanadi, lokal serverni ichiga olmaydi.

### Zaxira nusxadan tiklash

```sh
docker compose run --rm --entrypoint ls backup /backups                          # mavjud nusxalar
docker compose cp backup:/backups/talimpro-YYYY-MM-DD.dump ./talimpro.dump       # serverga nusxalash
docker compose exec -T db pg_restore -U talimpro -d talimpro --clean --if-exists < talimpro.dump
```
Yuklangan vazifa fayllari `talimpro_media` volume’ida; ularni alohida zaxiralang. Zaxira nusxalarni ba'zan boshqa serverga ham ko‘chirib turing.

## Testlar va CI

`python manage.py test` (189 ta test). Har push va pull request’da GitHub Actions SQLite va PostgreSQL’da testlarni, migratsiyalar tekshiruvini va Docker build’ni ishga tushiradi (`.github/workflows/ci.yml`). `main` branch’ni himoyalang va shu uchala tekshiruvni majburiy qiling.

## Yangi imkoniyatlar

| Bo‘lim | Qayerda | Sozlash |
| --- | --- | --- |
| To‘lovlar (hisob, qarzdorlar, Click/Payme) | `/tolovlar/`, `/tolovlar/qarzdorlar/` | `CLICK_*`, `PAYME_*` (`.env.example`) |
| Uyga vazifa | `/vazifalar/` | `MEDIA_ROOT` (doimiy diskka ulang) |
| Push bildirishnomalar | `/bildirishnomalar/` | `python manage.py generate_vapid_keys` → `VAPID_*` |
| Rus tili | yuqoridagi UZ/RU tugmasi | `locale/ru`, yangilash: `tools/extract_messages.py`, `tools/po2mo.py` |
| Ochiq sahifalar | `/kurslar/`, `/narxlar/`, `/ariza/` | kurslar admin panelda (Kurslar) |
| Hisobot eksporti | `/hisobot/` (Excel/PDF) | — |
| 2FA (ixtiyoriy) va jurnal | `/sozlamalar/#ikki-bosqich`, admin panel → O‘zgarishlar jurnali | `ADMIN_2FA_REQUIRED=True` administratorlar uchun majburiy qiladi (standart: o‘chiq) |

**To‘lov provayderlari.** Click va Payme kabinetida callback manzillarini kiriting:
Click — `https://<domen>/tolov/click/` (Prepare va Complete), Payme — `https://<domen>/tolov/payme/`.
Payme hisob maydoni: `invoice_id`. Kalitlar faqat `.env` da saqlanadi. Birinchi marta ishga tushirishdan
oldin provayderning test rejimida (Payme: `PAYME_TEST=True`) sinab ko‘ring.

**Oylik hisoblar.** Guruhga “oylik to‘lov” summasini kiriting, so‘ng `/tolovlar/` sahifasida
“Shu oy uchun hisob yaratish” tugmasini bosing (qayta bosish dublikat yaratmaydi).

**2FA.** Har qanday foydalanuvchi Sozlamalar sahifasida 2FA ni ixtiyoriy yoqishi mumkin: QR kodni autentifikator ilovasiga ulaydi va 8 ta zaxira kod oladi. O‘chirish uchun joriy parol va kod kerak. `ADMIN_2FA_REQUIRED=True` bo‘lsa, administratorlar uchun 2FA majburiy bo‘ladi. Telefon va kodlar yo‘qolsa: `python manage.py reset_2fa <login>`.
