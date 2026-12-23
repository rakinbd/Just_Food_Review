# FoodFinder: food review and restaurant discovery

Next.js 16 (App Router), JavaScript, MongoDB with Mongoose, Tailwind CSS 4, Zod, Recharts.

## Requirements
- Node.js 20.9 or newer
- MongoDB 6 or newer (local, or a free MongoDB Atlas cluster)

## Install and run
```bash
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
# fill in MONGODB_URI, AUTH_SECRET and the ADMIN_* values
npm run db:setup                # indexes and default categories (safe to re-run)
npm run create-admin            # creates the first admin from ADMIN_*
npm run dev                     # http://localhost:3000
```
Production: `npm run build && npm start`.

Generate a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

## Environment variables
| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Database connection string |
| `AUTH_SECRET` | Signs sessions and check-in codes (32+ characters) |
| `APP_URL` | Public URL, used in QR codes. An `https` URL makes cookies Secure |
| `APP_TIMEZONE` | Used for "open now" (default `Asia/Dhaka`) |
| `CLOUDINARY_*` | Image storage. Without it, images go to `./uploads` (local development only) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional click-to-place map for owners (enable Maps JavaScript API, restrict by referrer). Set before `npm run build` |
| `ADMIN_*` | Read only by `create-admin`. Remove after use |
| `TRUSTED_PROXY_HOPS` | Reverse proxies in front of the app |

Restaurant maps and directions use Google Maps links and embeds that need no key.

## Admin
Admins can only be created with `npm run create-admin`; registration rejects the role. Log in with either option on the login page.

## First run
1. Register as an owner, add a restaurant and menu.
2. Log in as admin and approve it under Pending approvals.
3. Register as a reviewer and write a review.
4. To verify a visit: the owner opens **My restaurants → Show check-in QR**; the reviewer scans it on a phone and allows location.

Phones allow location only over HTTPS (or `localhost`), so test check-in from a phone on a deployed or tunnelled HTTPS URL.

## Structure
```
src/app          pages and API route handlers
src/components   UI, grouped by feature
src/services     business logic and database operations
src/models       Mongoose schemas
src/validations  Zod schemas
src/lib          database, auth, sessions, errors, route wrapper, rate limit
src/proxy.js     redirects for private areas (Next.js 16 name for middleware)
```
Every API route goes through `route()` in `src/lib/api.js`: origin check, session, role, id and body validation, error handling. Ownership is enforced in the services.

## Rules worth knowing
- One review per restaurant, plus one for each later verified visit.
- A visit is verified by a QR code that expires after 2 minutes **and** device location near the restaurant.
- Dishes are rated as part of a review.
- Changing a listing's name, address or location sends it back for approval.
- Listings with reviews and dishes with ratings cannot be deleted by owners.
- Trending = last 30 days of reviews (weighted by rating), reactions, saves and views; the last 7 days count double for reviews and saves.

## Tests
`tests/e2e.js` writes test data, so point it at a throwaway database:
set `MONGODB_URI` to e.g. `.../foodfinder_test`, run `db:setup` and `create-admin`, start the app, then `npm run test:e2e`.

## Known limits
- GPS can be spoofed, and a QR code can be forwarded within its 2 minutes. Verification raises the cost of faking a visit but cannot prove one.
- There is no email verification or password reset (no email service was specified), so one person can create several accounts.
- IP rate limiting relies on your reverse proxy setting `X-Forwarded-For`.
- Deleted or replaced images are not removed from storage.
- Admin user and report lists show the latest 100.
- Reactivating a suspended owner does not reapprove their listings; do that under Restaurants.
