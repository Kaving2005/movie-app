# 🎬 CineHub — IMDb Movie App

A full-stack movie app that fetches **real movie data from IMDb via OMDB API**.
Built with **React 18 + Node.js + MySQL**.

---

## Features

| Feature | Details |
|---|---|
| 🔍 Search | Search any movie by title, actor, or director (IMDb data) |
| 🎬 Popular | Curated list of 16 popular IMDb movies on homepage |
| 📋 Movie Detail | Full IMDb info: rating, votes, Rotten Tomatoes, Metascore, box office, awards |
| ♥ Favorites | Save movies to personal favorites (stored in MySQL) |
| ◎ Watchlist | Track Want/Watching/Watched status (stored in MySQL) |
| ⭐ Reviews | Rate movies 1–10 and write reviews |
| 🔐 Auth | JWT register/login |
| 🔗 IMDb Links | Every movie links directly to its IMDb page |

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express |
| Database | MySQL 8+ |
| Movie Data | OMDB API (IMDb-powered) |
| Auth | JWT + bcryptjs |

---

## Quick Start

### 1. Get a Free OMDB API Key

Visit **https://www.omdbapi.com/apikey.aspx** → select Free plan → confirm email.
You'll get a key like `a1b2c3d4`.

### 2. Setup MySQL Database

```sql
-- In MySQL client:
source path/to/movie-app/backend/database.sql
```

### 3. Configure Backend

```bash
cd movie-app/backend
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=movieapp
JWT_SECRET=any_long_random_string
OMDB_API_KEY=your_omdb_key_here
FRONTEND_URL=http://localhost:3000
```

```bash
npm start
```

### 4. Start Frontend

```bash
cd movie-app/frontend
npm install
npm start
```

Open **http://localhost:3000** 🎉

Optional frontend `.env` for local development:
```
REACT_APP_API_URL=http://localhost:5000/api
```

If you leave it unset, the CRA dev proxy in `frontend/package.json` will continue to work locally.

---

## Deployment Guide

This app has 3 deployable parts:

1. Frontend: React app
2. Backend: Node/Express API
3. Database: MySQL

### Recommended setup

- Deploy the **frontend** to Vercel or Netlify
- Deploy the **backend** to Render or Railway
- Use a hosted **MySQL** database such as Railway MySQL, PlanetScale, or Aiven/MySQL

### Important production note

By default the frontend now supports a custom API URL using:

```
REACT_APP_API_URL=https://your-backend-domain.com/api
```

If you do not set this in production, the frontend will try to call `/api` on the same domain it is hosted on.

### Backend deployment

Deploy the `backend` folder as a Node service.

Build/install command:
```bash
npm install
```

Start command:
```bash
npm start
```

Set these environment variables in your backend host:
```
PORT=5000
DB_HOST=your-db-host
DB_PORT=3306
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=movieapp
JWT_SECRET=your-long-random-secret
OMDB_API_KEY=your-omdb-key
FRONTEND_URL=https://your-frontend-domain.com
```

### Database setup

Create a MySQL database and run:

```sql
source backend/database.sql
```

If your provider gives you a database name automatically, create the tables inside that DB and remove the `CREATE DATABASE` / `USE movieapp` lines if needed before running the script.

### Frontend deployment

Deploy the `frontend` folder as a static React app.

Build command:
```bash
npm run build
```

Set this environment variable in the frontend host:
```
REACT_APP_API_URL=https://your-backend-domain.com/api
```

### Deploy order

1. Create the MySQL database
2. Import `backend/database.sql`
3. Deploy backend and set backend env vars
4. Verify `https://your-backend-domain.com/api/health`
5. Deploy frontend and set `REACT_APP_API_URL`
6. Test login, OMDB search, favorites, watchlist, and reviews

### Common issues

- `CORS error`: `FRONTEND_URL` on the backend does not exactly match your frontend domain
- `Network Error` in frontend: `REACT_APP_API_URL` is missing or wrong
- `MySQL connection failed`: DB host/user/password/port are incorrect, or your DB provider requires SSL
- `OMDB failed`: invalid or missing `OMDB_API_KEY`

---

## API Endpoints

### OMDB / IMDb
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/omdb/popular | 16 curated popular films |
| GET | /api/omdb/search?q=batman&page=1 | Search IMDb |
| GET | /api/omdb/movie/:imdbId | Full movie detail |
| GET | /api/omdb/title?t=Inception | Search by exact title |

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user (JWT) |

### User (JWT required)
| Method | Endpoint | Description |
|---|---|---|
| GET/POST | /api/user/favorites | Get / toggle favorite |
| GET/POST | /api/user/watchlist | Get / update watchlist |
| DELETE | /api/user/watchlist/:imdbId | Remove from watchlist |
| POST | /api/user/reviews | Add/update review |

---

## Test Login

Email: `admin@cinehub.com`  
Password: `password`

---

## Notes

- OMDB free plan: **1,000 requests/day**
- IMDb IDs look like `tt1375666` (Inception), `tt0468569` (Dark Knight)
- All favorites/watchlist/reviews stored in MySQL by IMDb ID
