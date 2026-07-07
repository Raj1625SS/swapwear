# SwapWear — Clothing Swap Marketplace

SwapWear is a full-stack marketplace where users trade clothes instead of buying them.
This repo contains a production-oriented MVP covering authentication, listings, swap
requests, real-time chat, wishlists, notifications, and an admin dashboard.

```
swapwear/
├── backend/     Express + MongoDB API, Socket.IO, Cloudinary uploads
└── frontend/    React + Vite SPA (design tokens: forest green / cream / antique gold)
```

## Stack

| Layer      | Tech |
|------------|------|
| Frontend   | React 18, Vite, React Router, Axios, Socket.IO client, Recharts, react-hot-toast |
| Backend    | Node.js, Express, MongoDB (Mongoose), Socket.IO |
| Auth       | JWT (httpOnly cookie + bearer), bcrypt password hashing |
| Uploads    | Multer (temp disk) → Cloudinary |
| Security   | Helmet, CORS, express-rate-limit, express-mongo-sanitize, express-validator |

## 1. Prerequisites

- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB)
- A free Cloudinary account (for image uploads)
- An SMTP account for outbound email (Gmail App Password works fine for dev)

## 2. Backend setup

```bash
cd backend
cp .env.example .env     # fill in MONGO_URI, JWT_SECRET, CLOUDINARY_*, SMTP_*
npm install
npm run seed              # creates a default admin: admin@swapwear.com / Admin@12345
npm run dev                # starts on http://localhost:5000
```

Change the seeded admin password immediately after your first login.

## 3. Frontend setup

```bash
cd frontend
cp .env.example .env     # VITE_API_URL, VITE_SOCKET_URL
npm install
npm run dev                # starts on http://localhost:5173
```

## 4. Core features implemented

- **Auth**: register, login, logout, forgot/reset password, email verification tokens, JWT-protected routes
- **Listings**: create (multi-image upload, drag & drop), browse with search/filter/sort/pagination, edit, delete, like/wishlist
- **Swap requests**: send, accept, reject, complete, cancel, with a status history trail and notifications
- **Real-time chat**: Socket.IO powered messaging per swap, typing indicator, seen status, image sharing, emoji picker
- **Dashboard**: overview, my listings, swap requests, wishlist, notifications, profile editor, basic analytics
- **Admin dashboard**: platform stats with charts, user management (ban/delete), listing moderation (remove)
- **Security**: bcrypt hashing, JWT, role-based admin middleware, Helmet, rate limiting, Mongo sanitization, input validation
- **UI/UX**: Playfair Display + DM Sans, forest/cream/gold palette, dark mode, skeleton loaders, toasts, hover animations, responsive layout

## 5. Not fully wired (intentionally — needs your credentials/config)

These were listed as "bonus" in the spec. Stubs/extension points exist, but they need
real provider credentials to function, so they weren't faked:

- Google / GitHub OAuth login — `oauth` fields already exist on the `User` model; add
  `passport-google-oauth20` / `passport-github2` strategies in `backend/config` and new
  routes under `/api/auth/google`, `/api/auth/github` once you have OAuth app credentials.
- PWA + push notifications — add a `manifest.json` and service worker in `frontend/public`,
  then wire the Notification model to `web-push`.
- AI-powered recommendations / swap value calculator refinement — the `estimatedValue` /
  `swapPoints` fields are ready to feed into a recommendation model or a rules-based calculator.
- QR code per listing — `qrcode` npm package can generate one from each listing's URL on the item detail page.

## 6. Deployment

### Backend → Render
`backend/render.yaml` is included. Push this repo to GitHub, create a new **Blueprint**
on Render pointing at the repo, and fill in the environment variables it prompts for
(Mongo URI, JWT secret, Cloudinary keys, SMTP credentials, `CLIENT_URL` = your deployed
frontend URL).

### Frontend → Vercel
`frontend/vercel.json` is included for SPA routing. Import the repo in Vercel, set the
project root to `frontend/`, and add `VITE_API_URL` / `VITE_SOCKET_URL` pointing at your
deployed backend.

### Database → MongoDB Atlas
Create a free M0 cluster, add a database user, allow network access from `0.0.0.0/0`
(or Render's IPs), and copy the connection string into `MONGO_URI`.

## 7. API reference

```
Auth
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
POST   /api/auth/forgot-password
POST   /api/auth/reset-password/:token
GET    /api/auth/verify-email/:token

Listings
GET    /api/listings              (search, category, gender, condition, brand, location, sort, page, limit)
GET    /api/listings/:id
POST   /api/listings              (multipart: images[])
PUT    /api/listings/:id
DELETE /api/listings/:id
PATCH  /api/listings/:id/like

Users
GET    /api/users/:id
PATCH  /api/users/profile          (multipart: avatar)

Swaps
POST   /api/swaps
GET    /api/swaps
PATCH  /api/swaps/:id              (body: { action: accept|reject|complete|cancel })

Messages
GET    /api/messages/:swapId
POST   /api/messages/:swapId       (multipart: image, or text)

Wishlist
GET    /api/wishlist
POST   /api/wishlist/:listingId
DELETE /api/wishlist/:listingId

Notifications
GET    /api/notifications
PATCH  /api/notifications/:id/read
PATCH  /api/notifications/read-all

Admin (role: admin)
GET    /api/admin/stats
GET    /api/admin/users
DELETE /api/admin/users/:id
PATCH  /api/admin/users/:id/ban
GET    /api/admin/listings
DELETE /api/admin/listings/:id
```

## 8. Database models

`User`, `Listing`, `SwapRequest`, `Message`, `Notification`, `Wishlist`, `Review` — see
`backend/models/*.js` for full schemas.

## 9. Suggested next steps

1. Wire up review submission after a swap reaches `completed` (Review model is ready).
2. Add image compression on upload (e.g. `sharp`) before sending to Cloudinary.
3. Add infinite scroll as an alternative to numbered pagination on `/browse`.
4. Add OAuth, PWA manifest, and QR codes per the "bonus" section above.
