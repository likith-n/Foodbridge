# FoodBridge

Restaurants, hostels and event halls often have good food left over. FoodBridge lets them post it, so NGOs and volunteers can claim and collect it before it expires.

## Features
- Register and log in as a donor or a receiver
- Donors post food with quantity, pickup address and a "safe until" time
- Receivers see available food, most urgent first, then claim it and mark it picked up
- Only one receiver can claim a donation, even if two click at once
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
Status flow: `available -> claimed -> picked_up`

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
_Add screenshots here: login, donor view, receiver view._

## Known limitations
- No maps, notifications or live updates (use Refresh)
- Anyone can register as a receiver; NGOs are not verified
- The login token is kept in localStorage
- No rate limiting on login
- No editing of donations (donors can cancel their own available donations)

## AI development experience
_Describe the tools you actually used, including any help outside Code0._

| Code0 task | How it helped | What I verified | Outcome |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
