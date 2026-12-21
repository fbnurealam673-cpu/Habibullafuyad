# Reseller platform (Next.js + MySQL)
1. phpMyAdmin > Import > database/habibullafuyad_full.sql   (already have a database? import database/update_all.sql instead)
2. Double-click start.bat, or in this folder: npm install, then npm run dev  ->  http://localhost:3000
3. Admin: /admin (admin@demo.com / admin123 - change it in Admin > Security)   Vendor: /dashboard (seller@demo.com / seller123)
See CODE_GUIDE.md for where to change things and the security checklist.

## Security checklist (before going live)
1. `.env.local`: set `JWT_SECRET` to a long random string (24+ characters, not starting with `change-me`) and a real `DB_PASSWORD`. The site refuses to log anyone in on a live server until JWT_SECRET is strong.
2. Admin > Security: change the default admin password (`admin@demo.com / admin123`). Delete or change the demo vendor (`seller@demo.com / seller123`).
3. Put the site behind HTTPS (nginx / Cloudflare). Keep `COOKIE_SECURE` unset so login cookies are marked Secure.
4. Do not upload `.env.local` to GitHub (a `.gitignore` is included).
5. When you block a vendor or reset a password, their old logins stop working immediately.
