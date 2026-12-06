# Safar Stays

**CS4032 Web Programming · Semester Project · G19 · BCY-5A**  
**Topic 16 · Hotel booking**

Safar Stays is a full-stack hotel catalogue and reservation app for fictional Pakistani hotels. Guests browse hotels and rooms, compare nightly rates, and sign in to manage their reservations. Administrators manage hotels and update reservation statuses.

## Local setup

Use Node.js 22 LTS with npm and a MongoDB Atlas cluster or local MongoDB replica set. The reservation flow uses MongoDB transactions to protect against overlapping bookings.

1. Run `npm install`.
2. Copy `.env.example` to `.env`. Set `DATABASE_URL` to the MongoDB connection string, including the database name. Generate an `AUTH_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`. Keep `AUTH_URL` equal to the URL you open in your browser.
3. Configure the three seed passwords in `.env`. For an isolated local grading database, use the values in the test account table below. Choose different values for shared environments.
4. Run `npx prisma db push` and then `npx prisma db seed`.
5. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

The seed imports the 15 hotels, 30 rooms, five destinations, and their amenities from Assignment 3. It also creates three demo accounts with bcrypt hashes. Re-running the seed leaves existing records and passwords intact. Seed against a fresh demo database when you need predictable credentials.

### Test accounts for a local demo

| Email | Role | Local example password | Environment variable |
| --- | --- | --- | --- |
| `admin@test.com` | ADMIN | `SafarAdmin@2026` | `SEED_ADMIN_PASSWORD` |
| `user@test.com` | USER | `SafarGuest@2026` | `SEED_CUSTOMER_PASSWORD` |
| `second@test.com` | USER | `SafarGuest2@2026` | `SEED_SECOND_CUSTOMER_PASSWORD` |

## Pages

| Path | Access | Purpose |
| --- | --- | --- |
| `/`, `/destinations` | Public | Featured hotels and destinations |
| `/hotels`, `/hotels/[id]`, `/rooms/[id]` | Public | Search, filter, sort, and browse |
| `/login`, `/register` | Signed out | Sign in or create a customer account |
| `/booking/[id]` | USER | Request a reservation for a room |
| `/dashboard`, `/dashboard/bookings/[id]` | USER | List, view, reschedule, and cancel owned bookings |
| `/admin` | ADMIN | Manage hotels and booking statuses |
| `/forbidden` | Public | Explain denied access |

Next.js Server Components query Prisma for page data. The proxy handles navigation redirects and callback URLs. The protected pages, API handlers, and Server Actions each check the authenticated account and applicable role. Customer booking reads and writes also verify ownership.

## API reference

JSON requests use `Content-Type: application/json`. Protected routes use the Auth.js session cookie. Hotel and room IDs are URL slugs. Booking and destination IDs are MongoDB ObjectIds.

| Method | Path | Access | Request body or query | Success response |
| --- | --- | --- | --- | --- |
| GET | `/api/hotels` | Public | `q`, `city`, `page`, `limit` are optional query parameters | 200 `{ hotels, page, limit }` |
| GET | `/api/hotels/[id]` | Public | Hotel slug in path | 200 `{ hotel }` |
| POST | `/api/hotels` | ADMIN | `slug, name, style, description, image, destinationId, roomName, rate, capacity` | 201 `{ hotel }` |
| PATCH | `/api/hotels/[id]` | ADMIN | One or more of `name, style, description, image, destinationId` | 200 `{ hotel }` |
| DELETE | `/api/hotels/[id]` | ADMIN | Hotel slug in path. Use a hotel without bookings. | 200 `{ deleted: true }` |
| GET | `/api/destinations` | Public | No body | 200 `{ destinations }` |
| GET | `/api/rooms/[id]` | Public | Room slug in path | 200 `{ hotel, room }` |
| POST | `/api/register` | Public | `name, email, password` | 201 `{ user }` with safe fields |
| GET | `/api/bookings` | USER | No body | 200 `{ bookings }` for the signed-in owner |
| POST | `/api/bookings` | USER | `room, guestName, arrival, departure` | 201 `{ booking }` |
| GET | `/api/bookings/[id]` | USER owner | Booking ID in path | 200 `{ booking }` |
| PATCH | `/api/bookings/[id]` | USER owner | `arrival, departure` | 200 `{ booking }` |
| DELETE | `/api/bookings/[id]` | USER owner | Booking ID in path. Cancels and retains the history. | 200 `{ booking }` |
| GET | `/api/admin/bookings` | ADMIN | No body | 200 `{ bookings }` |
| PATCH | `/api/admin/bookings/[id]/status` | ADMIN | `status` is `PENDING`, `CONFIRMED`, or `CANCELLED` | 200 `{ booking }` |
| GET / POST | `/api/auth/[...nextauth]` | Auth.js | Auth.js session and credential protocol | Provider response |

Dates use `YYYY-MM-DD`. Hotel photos use paths from `public/photos`, such as `/photos/apricot-house.webp`. Safar API errors use `{ "error": "message" }` with `400` for invalid input or booking rules, `401` for missing authentication, `403` for denied access, `404` for missing records, and `500` for unexpected failures.

## Grading walkthrough

Run `npm run lint` and `npm run build` after setup. Then work through these checks in a browser and Postman.

1. Open `/hotels?city=Hunza`, choose a hotel and room, and try `/hotels/unknown` for the custom 404.
2. Visit a room’s booking page while signed out. Confirm the login redirect includes a callback URL. Test an incorrect password and register a fresh account with duplicate and empty fields.
3. Sign in as a customer, request a future booking, and reload its dashboard page. Try booking the same room over overlapping dates and test rescheduling and cancellation.
4. Open `/admin` as a customer. Sign in as the second customer and paste the first account’s booking URL. With the second account’s cookie, repeat the first account’s booking GET, PATCH, and DELETE in Postman. Expect the customer to be denied in each case.
5. Call `GET /api/admin/bookings` with no session cookie for `401`, then with a customer session cookie for `403`. Use an admin account to add, edit, and delete a test hotel, and confirm a customer reservation.
6. Show `prisma/schema.prisma`, one Route Handler, one Server Action, `auth.ts`, and `proxy.ts`. Show the seed accounts and their hashed passwords in the approved MongoDB viewer using demo data.

| Member | Roll number | Contribution |
| --- | --- | --- |
| Massab Saeed (Group Leader) | 24I-2106 | Project introduction, registration, login and logout, Auth.js credentials flow, and protected-page redirects. Covers the customer admin-access check and the unauthenticated `401` request in Postman. |
| Musawir Altaf | 24I-2134 | Homepage, destinations, hotel catalogue, search, filtering, sorting, and hotel detail pages. Covers admin hotel CRUD, the hotel API, and the Prisma relationships between hotels, rooms, and amenities. |
| Moiz Hassan | 24I-2096 | Room details, booking form and price calculation, customer booking dashboard, rescheduling, cancellation, and admin booking confirmation. Covers the booking Server Action, ownership checks, and password-hash evidence in MongoDB. |


- **ERD** [docs/erd.png](docs/erd.png)
- **Project Repository** [Safar Stays](https://github.com/Moiz-Hassan-Sandhu/Safar-Stays). 
- **Video** https://drive.google.com/file/d/1zULMH3LVEZNE06Zn__h_OVKI_gL0-MOL/view?usp=sharing.
- **AI tools** OpenAI ChatGPT / Codex helped interpret the brief, implement and review the frontend and full-stack code, and prepare the ERD and grading checks.
- **Final name** `Project_G19_24I-2106_24I-2134_24I-2096.zip`.

## Photography

The hotels are fictional. The following Pexels photographs illustrate similar properties and rooms. They are stored locally so the presentation can run offline after installation.

- apricot-house: https://www.pexels.com/photo/27864869/
- the-saffron-haveli: https://www.pexels.com/photo/31426712/
- indus-river-house: https://www.pexels.com/photo/29525584/
- shigar-garden-inn: https://www.pexels.com/photo/28732841/
- margalla-house: https://www.pexels.com/photo/32806486/
- the-juniper-loft: https://www.pexels.com/photo/36726738/
- gulberg-townhouse: https://www.pexels.com/photo/18687092/
- date-palm-court: https://www.pexels.com/photo/9119626/
- saltoro-lodge: https://www.pexels.com/photo/9276418/
- the-diplomat-garden: https://www.pexels.com/photo/7174107/
- altit-terrace: https://www.pexels.com/photo/28732827/
- the-copper-courtyard: https://www.pexels.com/photo/35179854/
- rohri-guest-house: https://www.pexels.com/photo/34925655/
- satpara-stone-house: https://www.pexels.com/photo/19696887/
- blue-jacaranda: https://www.pexels.com/photo/7587470/
- hunza-double: https://www.pexels.com/photo/19737829/
- hunza-suite: https://www.pexels.com/photo/30835932/
- lahore-double: https://www.pexels.com/photo/20653866/
- lahore-suite: https://www.pexels.com/photo/28347471/
- sukkur-double: https://www.pexels.com/photo/6876832/
- sukkur-suite: https://www.pexels.com/photo/28347475/
- skardu-double: https://www.pexels.com/photo/30722813/
- skardu-suite: https://www.pexels.com/photo/34919722/
- islamabad-double: https://www.pexels.com/photo/2983198/
- islamabad-suite: https://www.pexels.com/photo/28347470/
