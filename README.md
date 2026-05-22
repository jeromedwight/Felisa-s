# Felisa's Grind and Brew — Admin System

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB via Mongoose
- UI Library: Material UI (MUI)

## Project Structure

- `client/` — React frontend application
- `server/` — Express backend, file upload handling, and JSON sync
- `server/menu.json` — menu data used by the app
- `server/admins.json` — admin user data used by the app
- `server/uploads/` — uploaded menu and admin images

## Setup Instructions

### 1. Install dependencies

Frontend:

```bash
cd client
npm install
```

Backend:

```bash
cd server
npm install
```

### 2. Run the app

Start the backend first:

```bash
cd server
npm start
```

Start the frontend in a separate terminal:

```bash
cd client
npm run dev
```

### 3. Database

- The backend connects to MongoDB at: `mongodb://127.0.0.1:27017/felisas-db`
- The app also reads and writes JSON data in `server/menu.json` and `server/admins.json`
- No additional `.env` file is required for the current setup

## Default Admin Credentials

- Email: `admin@felisas.com`
- Password: `admin123`

## Notes

- Image uploads are stored in `server/uploads/`
- Make sure MongoDB is running before starting the backend
