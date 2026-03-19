# Sticky Notes

A React + Vite sticky notes board with a lightweight Node backend for saving notes.

## What It Does

- Shows a polished sticky notes board UI
- Reads notes from a backend endpoint
- Saves new sticky notes through `POST /api/notes`
- Falls back to browser storage if the backend is unavailable

## Run Locally

Open two terminals in the project folder.

### 1. Start the backend

```bash
npm run server
```

The API runs at `http://localhost:4000`.

### 2. Start the frontend

```bash
npm run dev
```

The Vite dev server proxies `/api` requests to the backend automatically.

## Production Notes

- Frontend build: `npm run build`
- Backend start: `npm run server`
- Notes are stored in [server/data/notes.json](/C:/Users/Admin/OneDrive/Desktop/Projects/StickyNotes/sticky-notes/server/data/notes.json)

If you want multi-device sync in production, the next upgrade would be moving from the JSON file to a real database such as Supabase, PostgreSQL, or MongoDB.
