# CAMPUSCORE

**Manage Students. Connect Data. Simplify Education.**

A full-stack Student Management System: React 18 + Vite frontend, Express REST API, MySQL database.
Theme: Midnight Blue & Ice, with light and dark modes.

## Features
- Dashboard with live statistics, charts, recent registrations, recent activity and API/MySQL status
- Register, view, edit and delete students (all stored in MySQL, nothing in localStorage)
- Directory with search, department and year filters, sorting, pagination and delete confirmation
- Analytics (department, academic year, monthly trend) built from real database records
- API Explorer with all 6 endpoints and a real health-check button
- Settings, light/dark theme (saved in localStorage), toasts, skeleton loaders, reduced-motion support

### Design and themes (v1.1)
- **Light theme:** airy ice-white with a softly drifting aurora background, frosted cards and midnight-navy accents.
- **Dark theme:** deep midnight with glowing ice-blue accents. Toggle it with the sun/moon switch in the top bar; the choice is saved in localStorage.
- **Display typography:** headings use the Fraunces serif, body text uses Inter.
- **Section names:** pages and cards have their own names, for example *Enrol a New Scholar*, *The Scholar Roll*, *Insight Atlas*, *Enrolment Tide*, *Department Constellation*, *Year Spectrum* and *Vital Signs*.
- **Charts (all built from MySQL data):** glowing trend area, donut with centre total, ranked department bars, radial year rings, department radar, monthly heat strip and card sparklines.
- **Mobile:** slide-in drawer, floating bottom tab bar with a register button, stacked student cards instead of a wide table, 44 px touch targets.
- **Top bar:** breadcrumbs, quick search (press Ctrl + K), notifications from real activity, and a profile menu.
- **Sidebar:** collapsible, with live API and MySQL status and the current user.

## Tech stack
React 18, Vite, JavaScript, React Router DOM, Axios, Recharts, Lucide React, CSS3, Node.js, Express, mysql2/promise, dotenv, cors, MySQL, Postman.

## Architecture
```
Browser (React, port 5173) --Axios--> Express API (port 5000) --mysql2 pool--> MySQL (port 3306)
```
Backend is MVC-style: routes -> controllers -> models -> database pool, with central error handling.

## Folder structure
```
campuscore/
  frontend/   React app (src/components, layouts, pages, services, hooks, context, styles, utils)
  backend/    Express API (config, controllers, routes, middleware, models, utils, server.js)
  database/   schema.sql
  postman/    Collection + environment
  README.md  .gitignore
```

## Requirements
- Node.js 18 or newer (LTS) from https://nodejs.org
- MySQL Server 8 + MySQL Workbench from https://dev.mysql.com/downloads/installer/
- Visual Studio Code, Postman (optional but recommended)

## Setup on Windows (step by step)

### 1. Install Node.js and check it
Download the LTS installer from nodejs.org and keep clicking Next. Then open VS Code, press **Ctrl + `** to open the terminal (PowerShell) and run:
```
node -v
npm -v
```
Both should print version numbers.

### 2. Install MySQL
Run the MySQL Installer, choose **Server only + Workbench** (or "Developer Default"). When asked, set a **root password and remember it**. Keep the default port 3306 and finish the wizard.

### 3. Create the database
1. Open **MySQL Workbench** and double-click the local instance (Local instance MySQL80). Enter your root password.
2. Menu **File > Open SQL Script**, choose `database/schema.sql`.
3. Click the **lightning bolt** button to run the whole script.
4. In the left panel click the refresh icon. You should see `campuscore_db` > Tables > `students`.

The script also inserts 10 clearly labelled fake test students. Delete them with `DELETE FROM students;` if you want an empty system.

### 4. Open the project
In VS Code: **File > Open Folder** and pick the `campuscore` folder. Open the terminal with **Ctrl + `**.

### 5. Configure the backend
In the VS Code terminal:
```
cd backend
copy .env.example .env
```
Open `backend/.env` and put your real MySQL password:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_real_password
DB_NAME=campuscore_db
```
Save the file. Never commit this file (it is already in .gitignore).

### 6. Install and start the backend (Terminal 1)
```
cd backend
npm install
npm run dev
```
You should see `CAMPUSCORE API running at http://localhost:5000/api` and `MySQL connection: OK`.
If you see `MySQL connection FAILED`, see Troubleshooting. Leave this terminal running.

### 7. Test the health endpoint
Open http://localhost:5000/api/health in your browser. You should see JSON with `"connected": true`.

### 8. Install and start the frontend (Terminal 2)
Click the **+** icon in the VS Code terminal panel to open a second terminal, then:
```
cd frontend
copy .env.example .env
npm install
npm run dev
```
Open http://localhost:5173. The sidebar badge should say **API and MySQL online**.

### 9. Register a student and verify it is in MySQL
1. Click **Register Student**, fill in the form and click **Register student**.
2. In MySQL Workbench run:
```sql
USE campuscore_db;
SELECT * FROM students ORDER BY id DESC;
```
Your new student is the top row. Edit or delete the student in the app and run the query again to see the change.

## API documentation
Base URL: `http://localhost:5000/api`

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | /health | Server status plus a real MySQL query | 200 | 503 if MySQL is down |
| POST | /students | Create student | 201 | 400 validation, 409 duplicate |
| GET | /students | List students | 200 | |
| GET | /students/:id | One student | 200 | 400, 404 |
| PUT | /students/:id | Update student | 200 | 400, 404, 409 |
| DELETE | /students/:id | Delete student | 200 | 404 |

`GET /students` query parameters: `search` (name, roll number, email), `department`, `academic_year`, `sortBy` (full_name, roll_number, email, department, academic_year, created_at, updated_at), `order` (asc/desc), `page`, `limit` (max 1000).

Body for POST/PUT:
```json
{
  "roll_number": "CS2024001", "full_name": "Aarav Sharma", "email": "aarav@example.com",
  "phone": "9876543210", "department": "Computer Science", "course": "B.Tech Computer Science",
  "academic_year": "First Year", "address": "12 Lake View Road, Chennai"
}
```
Errors look like `{ "success": false, "message": "...", "errors": { "email": "..." } }`.

## Postman testing
1. Open Postman > **Import** > select both files in the `postman` folder.
2. Top-right environment dropdown: choose **CAMPUSCORE Local**.
3. Make sure the backend is running.
4. Run requests in order: **1 Health Check**, **2 Register Student** (saves `studentId` automatically), **3 Get All**, **4 Get By ID**, **5 Update**, **6 Delete**.
5. Or right-click the collection > **Run collection** to run all six with their checks.

## Troubleshooting
| Problem | Fix |
|---|---|
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER` or `DB_PASSWORD` in `backend/.env`. Restart the backend after editing. |
| `ER_BAD_DB_ERROR` / `ER_NO_SUCH_TABLE` | Run `database/schema.sql` in Workbench. |
| `ECONNREFUSED` | MySQL is not running. Open Windows **Services**, start **MySQL80**. |
| Frontend says "Backend not reachable" | Start the backend; check `frontend/.env` has `VITE_API_BASE_URL=http://localhost:5000/api`; restart `npm run dev` after changing .env. |
| `Port 5000 already in use` | Change `PORT` in `backend/.env` and the port in `frontend/.env`. |
| PowerShell says scripts are disabled | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use the VS Code "Command Prompt" terminal. |
| `Client does not support authentication protocol` | In Workbench run: `ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_password';` |
| `npm` not recognised | Reinstall Node.js, then close and reopen VS Code. |

## Screenshots
Run the app, open each page in light and dark theme, press **Win + Shift + S**, and save the images in a `screenshots/` folder. Reference them here with `![Dashboard](screenshots/dashboard.png)`.

## Upload to GitHub
1. Install Git from https://git-scm.com and create an empty repository on github.com.
2. In the project root terminal:
```
git init
git add .
git status
```
Check that `.env` and `node_modules` are **not** listed (only `.env.example`).
```
git commit -m "Initial commit: CAMPUSCORE"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/campuscore.git
git push -u origin main
```

## Notes
- "Active students" equals all stored records because the schema has no status column.
- Dashboard and Analytics load up to 1000 students in one request and calculate charts in the browser.
