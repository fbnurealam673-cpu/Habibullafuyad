# Where to change what
| I want to change... | Open this |
|---|---|
| Brand name, logo, colors, hero, contact, SEO, WhatsApp number | Admin > Appearance & SEO (no code) |
| Every text of the home page, show/hide sections | Admin > Home page (no code) |
| Package names, prices, features | Admin > Packages (no code) |
| Products, categories, CSV import, images | Admin > Products / Import CSV / Media Library |
| Vendor approval, payments, domains | Admin > Vendors |
| Fallback texts when nothing is set | lib/config.js |
| Default home page texts (Bangla/English) | lib/home.js |
| Main home page layout | app/page.js (+ components/SiteShell.js, components/HeroArt.js for the animation, app/globals.css ".ha-*") |
| Register / Login pages | app/register/page.js, app/login/page.js |
| Vendor dashboard | app/dashboard/page.js |
| Vendor website (customer side) | components/StoreFront.js, StoreShell.js, ProductView.js, CartView.js, CheckoutView.js |
| Admin panel | app/admin/* |
| All server actions (save buttons) | app/api/admin, app/api/seller, app/api/[action], app/api/order, app/api/media |
| Database connection | .env.local (lib/db.js reads it) |

# Security built in
- Passwords are hashed (bcrypt). Login/registration are rate limited (lib/security.js).
- Every POST/DELETE checks same-origin and is rate limited. All database queries use bound parameters.
- Session cookie is HttpOnly, SameSite=Lax and Secure in production. In production the server refuses a weak JWT_SECRET.
- Uploads: only JPG/PNG/WEBP/GIF/MP4/WEBM, size limited, file content is checked, served with nosniff.
- Security headers: next.config.js.

# Before going live
1. Generate a secret:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"  and put it in .env.local as JWT_SECRET=...
2. Admin > Security: change the admin password.
3. Use HTTPS. (If you must test over plain http on a server IP, set COOKIE_SECURE=0 in .env.local, then remove it.)
