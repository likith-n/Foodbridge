# FoodBridge

Restaurants, hostels and event halls often have good food left over. FoodBridge lets them post it, so NGOs and volunteers can claim and collect it before it expires.

## Features
- Register and log in as a donor or a receiver
- Donors post food with quantity, pickup address and a "safe until" time
- Receivers see available food, most urgent first, then claim it and mark it picked up
- Only one receiver can claim a donation, even if two click at once
- Donors can cancel their own donation while it is still available
- Expired food is hidden and cannot be claimed
- Validation and clear error messages

## Technologies
MongoDB (Mongoose), Express 5, React 19 (Vite), Node.js, JWT, bcrypt

## Architecture
```
React client  --/api (JSON + JWT)-->  Express API  -->  MongoDB

server/  models/  middleware/ (auth, errors)  routes/  tests/
client/  src/ (components and API helper)
```
Status flow: `available -> claimed -> picked_up`, or `available -> cancelled`

| Method | Route | Who |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | anyone |
| GET | /api/donations | logged in |
| GET | /api/donations/mine | logged in |
| POST | /api/donations | donor |
| PATCH | /api/donations/:id/cancel | donor |
| PATCH | /api/donations/:id/claim | receiver |
| PATCH | /api/donations/:id/pickup | the receiver who claimed it |

## Quick start (Windows)
With Node.js and Docker Desktop installed and Docker running, double-click `start.bat`. It starts MongoDB, creates `server/.env`, installs packages and opens the app.

## Setup
Needs Node.js 20.19+ or 22.12+, and MongoDB (local or Atlas).

```
cd server
npm install
copy .env.example .env    # then edit JWT_SECRET and MONGO_URI
npm run dev
```
In a second terminal:
```
cd client
npm install
npm run dev
```
Open http://localhost:5173

## Tests
```
cd server
npm test
```
The first run downloads a temporary MongoDB, so it needs internet access.

## Screenshots
![Login](screenshots/login.png)
![Donor view](screenshots/donor.png)
![Receiver view](screenshots/receiver.png)

## Known limitations
- No maps, notifications or live updates (use Refresh)
- Anyone can register as a receiver; NGOs are not verified
- The login token is kept in localStorage
- No rate limiting on login or registration
- Weak password rule (6 characters minimum)
- Registration reveals whether an email is already registered
- Any logged-in account can see pickup addresses before claiming
- No security headers or pagination
- No editing of donations (donors can cancel their own available donations)

## AI development experience
I used Claude to plan the project, write the first version and help review changes. I used Code0 for the tasks below.

| Code0 task | How it helped | What I verified | Outcome |
|---|---|---|---|
| Traced the claim flow from React to MongoDB | Explained how double claims, expiry, auth and ownership are handled | Compared it with the claim route; the double-claim test passes | Confirmed, no code change |
| Added donor cancellation with tests | Planned and implemented the model, route, UI and tests | Had a wrong expected status code in the plan corrected (spotted with AI help), checked the diff, ran `npm test` (8/8 passed) and tried Cancel in the app | Merged |
| Security review of the auth and donation routes | Listed findings by severity, using a security reviewer agent | Checked the top finding in `server/index.js` (with AI help): the example JWT secret passed the startup check | Fixed that one (with Claude); listed main gaps under known limitations |
