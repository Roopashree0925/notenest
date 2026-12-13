# NoteNest

A note-taking web app with live sync across browser tabs.
AI-Assisted Pair Programming Lab, Program 08.

## Features
- Create, view, edit and delete notes, with a confirmation before deleting
- Instant search across titles, content and tags
- Tags, tag filters and seven note colours
- Pinned notes always appear first
- Markdown editor with Edit and Preview modes (raw HTML is not rendered)
- Live sync between tabs, with a warning if the note you are editing changes elsewhere
- Export one note or all notes as PDF or Markdown
- Pinned and Recently Updated views, note counts, dark mode, mobile menu, notifications

**Stack:** React, Vite, Node.js, Express, Socket.IO, React Markdown, pdf-lib, Lucide icons, and a JSON file or MongoDB.

## Setup

### 1. Install the tools
Install [Node.js](https://nodejs.org) (LTS, version 20 or newer) and [VS Code](https://code.visualstudio.com).
Check with `node -v` and `npm -v`.

### 2. Open the project
Unzip it, then in VS Code choose **File > Open Folder** and pick the `notenest` folder.
Open a terminal with **Terminal > New Terminal**.

### 3. Install the packages (once, needs internet)
    npm run install:all

### 4. Start the backend (terminal 1)
    cd server
    npm start

You should see `NoteNest server running on http://localhost:5050`.

### 5. Start the frontend (terminal 2: press the + in the terminal panel)
    cd client
    npm run dev

Open **http://localhost:5173**. Keep both terminals running. Press Ctrl+C to stop.

## MongoDB (optional)
Without any setup, notes are saved in `server/data/notes.json`. To use MongoDB:

1. Choose one:
   - **Local:** install MongoDB Community Server. Your address is `mongodb://127.0.0.1:27017/notenest`.
   - **Atlas (cloud):** create a free cluster at mongodb.com/atlas, add a database user, allow your IP
     under Network Access, then copy the connection string and add `/notenest` before the `?`.
2. In `server`, copy the example file: `cp .env.example .env` (Windows: `copy .env.example .env`).
3. Put the address after `MONGODB_URI=` in `.env` and restart the backend.
   The start message should say `(storage: MongoDB)`.

Notes are not moved automatically between the JSON file and MongoDB. Never upload `.env` to GitHub.

## API

| Method | Path             | What it does     | Success | Errors   |
|--------|------------------|------------------|---------|----------|
| POST   | `/api/notes`     | Create a note    | 201     | 400, 413 |
| GET    | `/api/notes`     | All notes        | 200     |          |
| GET    | `/api/notes/:id` | One note         | 200     | 400, 404 |
| PUT    | `/api/notes/:id` | Update (send only the changed fields) | 200 | 400, 404, 413 |
| DELETE | `/api/notes/:id` | Delete a note    | 200     | 400, 404 |

A note has `id`, `title` (required, up to 120 characters), `content`, `tags` (up to 10),
`colour` (yellow, peach, pink, lavender, blue, mint, white), `pinned`, `createdAt`, `updatedAt`,
and `version` (used by live sync). Errors look like `{ "error": "Title is required." }`.
(The lab slides write `/notes`; this app uses `/api/notes`.)

Live events sent by the server: `note:created`, `note:updated`, `note:deleted`.

## Folder structure
    notenest/
      package.json          shortcuts: install:all, build, start, test
      README.md
      client/
        index.html
        vite.config.js      forwards /api and /socket.io to the backend
        src/
          main.jsx, App.jsx, index.css
          pages/            Dashboard
          components/       Sidebar, NoteCard, NoteEditor, TagInput, ColourPicker,
                            MarkdownPreview, ConfirmDialog, EmptyState, Toasts
          hooks/            useNotes (data and live sync), useTheme, useToasts
          services/         api, socket, noteUtils, exportPdf, exportMarkdown, download
      server/
        server.js, app.js, .env.example
        routes/  controllers/  middleware/
        models/             Mongoose model
        store/              JSON file or MongoDB storage
        tests/              API and live sync tests

## Testing

Automatic tests (from the `notenest` folder, after installing):

    npm test

They cover the five edge cases (no title, updating a missing note, deleting twice,
invalid data, empty list), CRUD, and live sync with two clients.

Manual checklist, with http://localhost:5173 open in two tabs side by side:

- [ ] Both tabs show **Live**
- [ ] Saving with an empty title shows an error
- [ ] A note created in tab A appears once in tab B
- [ ] Edit, colour, pin, unpin and delete in one tab show in the other
- [ ] Pinned notes stay at the top
- [ ] Search and tag filters update instantly
- [ ] Preview shows headings, bold, italic, both lists, links, quotes and code
- [ ] `<script>alert(1)</script>` in a note does not run
- [ ] Both PDF buttons and both Markdown buttons download readable files
- [ ] Stop the backend: tabs show **Offline**. Start it again: they return to **Live**
- [ ] In browser developer tools, device mode (Ctrl+Shift+M) at phone width: menu and editor work

## Deployment (example: Render)
NoteNest has **no login**: anyone with the address can read, change and delete every note.
Do not put private information in a public copy.

1. Push the project to GitHub.
2. Create a MongoDB Atlas database (hosting services often erase local files, so do not rely on the JSON file).
   In Atlas Network Access, allow your host's addresses (for a student demo, `0.0.0.0/0`).
3. On render.com choose **New > Web Service** and select the repository.
4. Build command: `npm run build`   Start command: `npm start`
5. Add the environment variable `MONGODB_URI`. The host sets `PORT` itself.

To try the production version on your own computer: `npm run build`, then `npm start`,
and open http://localhost:5050.

## Known limits
- PDF export uses built-in fonts: emoji and non-Latin scripts (such as Hindi) and `₹` appear as `?`.
  Markdown export keeps every character.
- PDF formatting is simplified: headings, lists, quotes and code are kept, bold and italic are plain.
- If two people save the same field at once, the last save wins.
- The JSON file storage is meant for one running server.

## Troubleshooting
| Problem | Fix |
|---|---|
| PowerShell says "running scripts is disabled" | Use a Command Prompt terminal, or type `npm.cmd` instead of `npm` |
| "Cannot reach the server" | Start the backend in terminal 1 |
| Port 5050 already in use | Stop the other program, or change `PORT` in `server/.env` and the address in `client/vite.config.js` |
| MongoDB will not connect | Check the password and Atlas Network Access, or leave `MONGODB_URI` empty |
