# TA'LIM PRO — Windows ilovasi

Saytni alohida oynada ochadigan o‘ram (Electron). Android ilovasi kabi, u Django serverni o‘zi ichida olib yurmaydi: sayt onlayn joylashtirilgan bo‘lishi kerak.

## Sozlash
`config.json` dagi `siteUrl` ni haqiqiy HTTPS domen bilan almashtiring. Tayyor ilovada bu fayl `TalimPro.exe` bilan bir papkada; o‘zgartirib, ilovani qayta oching (qayta yig‘ish shart emas).

## Yig‘ish (Node.js 20+ kerak)
```sh
npm install
npm run build        # dist/TalimPro-win32-x64/ papkasi
```
`dist/TalimPro-win32-x64` papkasini ZIP qiling va tarqating. Foydalanuvchi ZIP ni ochib `TalimPro.exe` ni ishga tushiradi.

## Eslatma
`.exe` imzolanmagan, shuning uchun Windows SmartScreen birinchi ochilishda ogohlantirishi mumkin («Qo‘shimcha ma'lumot» → «Baribir ishga tushirish»). Imzolash uchun kod imzolash sertifikati kerak.
