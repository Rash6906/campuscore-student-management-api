# CAMPUSCORE: Student Management REST API

**Manage Students. Connect Data. Simplify Education.**

CAMPUSCORE is a full-stack student management system. A Node.js and Express REST API stores student records in a MySQL database, and a React dashboard lets you register, search, edit, delete and analyse those records. I built it for **Week 3 of my internship at Codomax Digital Solutions**.

## What it does

- Register a student with validation (required fields, email format, phone format).
- Reject duplicate roll numbers and duplicate emails with a clear `409` response.
- List students with search, department filter, academic year filter, sorting and pagination.
- View, update and delete a single student by ID.
- Check server and database health with a real query to MySQL.
- Show live dashboard numbers, charts and an activity feed calculated from the database, with a light and a dark theme.
- Ship a Postman collection and environment so every endpoint can be tested in one click.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Recharts, Lucide icons, CSS3 |
| Backend | Node.js, Express.js, mysql2 (promise pool), dotenv, cors |
| Database | MySQL (XAMPP MariaDB works too) |
| Testing | Postman |

## How the request flows

```
React page  ->  Axios service  ->  Express route  ->  Controller  ->  Model (SQL)  ->  MySQL
                                                          |
                                              Validators + error handler
```

- **routes**: map URLs to controller functions.
- **controllers**: validate input, call the model, choose the HTTP status code.
- **models**: hold every SQL query. All values are passed as parameters, never joined into the SQL text.
- **middleware**: one central error handler turns failures into consistent JSON.
- **config/db.js**: creates the MySQL connection pool from `.env`.

## Folder structure

```
campuscore/
  backend/
    config/db.js
    controllers/   studentController.js, healthController.js
    middleware/    errorHandler.js
    models/        studentModel.js
    routes/        studentRoutes.js, healthRoutes.js
    utils/         validators.js, asyncHandler.js, httpError.js
    server.js
    .env.example
  frontend/
    src/           components, layouts, pages, services, hooks, context, styles, utils
  database/
    schema.sql
  postman/
    CAMPUSCORE_API_Collection.json
    CAMPUSCORE_Local_Environment.json
  screenshots/
  README.md
```

## API endpoints

Base URL: `http://localhost:5000/api`

| Method | Path | Purpose | Success | Error codes |
|---|---|---|---|---|
| GET | `/health` | Server status and MySQL connectivity | 200 | 503 if MySQL is down |
| POST | `/students` | Register a student | 201 | 400 validation, 409 duplicate |
| GET | `/students` | List students | 200 | |
| GET | `/students/:id` | Get one student | 200 | 400 bad id, 404 not found |
| PUT | `/students/:id` | Update a student | 200 | 400, 404, 409 |
| DELETE | `/students/:id` | Delete a student | 200 | 404 |

`GET /students` accepts: `search`, `department`, `academic_year`, `sortBy`, `order` (asc or desc), `page`, `limit`.

Example request body for `POST /students` and `PUT /students/:id`:

```json
{
  "roll_number": "CS2024001",
  "full_name": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "phone": "9876543210",
  "department": "Computer Science",
  "course": "B.Tech Computer Science",
  "academic_year": "First Year",
  "address": "12 Lake View Road, Chennai"
}
```

## Database

Database name: `campuscore_db`. Table: `students`.

| Column | Type | Notes |
|---|---|---|
| id | INT | Primary key, auto increment |
| roll_number | VARCHAR(30) | Unique, required |
| full_name | VARCHAR(120) | Required |
| email | VARCHAR(150) | Unique, required |
| phone | VARCHAR(20) | |
| department | VARCHAR(120) | Required, indexed |
| course | VARCHAR(120) | Required |
| academic_year | VARCHAR(30) | Required, indexed |
| address | TEXT | |
| created_at | TIMESTAMP | Defaults to now |
| updated_at | TIMESTAMP | Updates automatically |

## Run it on your computer (Windows)

### Requirements
Node.js 18 or newer, and MySQL (for example XAMPP). Postman is optional but recommended.

### 1. Create the database
Start MySQL, open phpMyAdmin or MySQL Workbench, and run the whole file `database/schema.sql`.

### 2. Configure the backend
```
cd backend
copy .env.example .env
```
Open `.env` and set your MySQL details:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=campuscore_db
```
`.env` is listed in `.gitignore`, so your password is never uploaded.

### 3. Start the backend
```
npm install
npm run dev
```
You should see `CAMPUSCORE API running at http://localhost:5000/api` and `MySQL connection: OK`.

### 4. Start the frontend (second terminal)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

### 5. Verify the connection
Open http://localhost:5000/api/health. A working setup returns `"connected": true`.

## Testing with Postman

1. Import `postman/CAMPUSCORE_API_Collection.json` and `postman/CAMPUSCORE_Local_Environment.json`.
2. Select the **CAMPUSCORE Local** environment.
3. Run **Health check**, then **Register student**.
4. Copy the new student's `id` from the response into the `studentId` variable.
5. Run **Get all students**, **Get student by ID**, **Update student** and **Delete student**.

## Screenshots

### Backend running and connected to MySQL
![Backend running]

### Health endpoint
![Health check]

### Backend and frontend servers
![Servers]

### Dashboard (dark theme, live data)
![Dashboard]

### Postman tests
![POST 201]
![GET 200]
![PUT 200]
![DELETE 200]

### Data stored in MySQL
![students table]

## Troubleshooting

| Problem | Fix |
|---|---|
| `EADDRINUSE ... :5000` | Another copy of the backend is running. Run `netstat -ano \| findstr :5000`, then `taskkill /PID <number> /F`. Or change `PORT` in `backend/.env` and `VITE_API_BASE_URL` in `frontend/.env`. |
| Health shows `"connected": false` | Start MySQL, then check `DB_USER`, `DB_PASSWORD` and `DB_NAME` in `backend/.env`. |
| Frontend says the backend is not reachable | Start the backend first, then restart the frontend. |
| `ER_ACCESS_DENIED_ERROR` | The MySQL password in `.env` is wrong. |

## What I learned

- Structuring an Express API into routes, controllers and models.
- Using a MySQL connection pool with parameterised queries.
- Returning the right HTTP status for each case (201, 400, 404, 409, 503).
- Validating input on both the server and the form.
- Testing every endpoint with Postman, then connecting a React interface to the same API.

## Author

Built by **RASHMI** during an internship at **Codomax Digital Solutions**.
