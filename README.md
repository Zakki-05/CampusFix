# CampusFix — Mini Civic/Campus Issue Tracker

CampusFix is a clean, interview-ready full-stack issue reporting and tracking platform for university and civic campuses. Students, faculty, and staff can report maintenance and infrastructure issues, monitor their real-time resolution progress, and filter reports by status and category.

All records are persisted in a local JSON database (`backend/issues.json`) without external relational database overhead.

---

## Features

- **Issue Reporting**: Submit new campus issues with title, description, category, and reporter name.
- **Issue Tracking & Listing**: Clean, organized cards displaying issue status, category, reporter, and timestamps.
- **Status Updates**: Real-time status toggle (`OPEN`, `IN PROGRESS`, `RESOLVED`) directly from the card controls.
- **Multi-parameter Filtering**: Filter issues by status (`open`, `in_progress`, `resolved`) and category (`infrastructure`, `water`, `electricity`, etc.) with server-side query processing.
- **Recent-First Sorting**: Automatic sorting by most recent submission timestamp.
- **Issue Deletion**: Delete issues with user confirmation and instant UI/stat synchronization.
- **Dynamic Dashboard Metrics**: 4 dynamic metric tiles reflecting Total Issues, Open, In Progress, and Resolved counts.
- **Zero-DB JSON Persistence**: Direct reads/writes to `backend/issues.json` ensuring persistence across restarts.
- **Responsive Modern UI**: Built with React and Tailwind CSS for mobile, tablet, and desktop viewports.

---

## Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **API Client**: Native Fetch API
- **Language**: JavaScript (ES6+)

### Backend
- **Framework**: Python 3 / Django 5
- **CORS**: `django-cors-headers`
- **Database**: Local JSON file storage (`backend/issues.json`)
- **API Protocol**: RESTful JSON endpoints

---

## Project Structure

```text
CampusFix/
│
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── issues.json
│   │
│   ├── campusfix/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   │
│   └── issues/
│       ├── __init__.py
│       ├── apps.py
│       ├── urls.py
│       └── views.py
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   │
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       │
│       ├── components/
│       │   ├── Header.jsx
│       │   ├── Stats.jsx
│       │   ├── IssueForm.jsx
│       │   ├── IssueFilters.jsx
│       │   ├── IssueList.jsx
│       │   └── IssueCard.jsx
│       │
│       └── services/
│           └── api.js
│
├── README.md
└── SELF_REPORT.md
```

---

## Installation & Setup

### 1. Backend Setup

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
```

(Optional) Create and activate a virtual environment:

```bash
# On Windows:
python -m venv venv
venv\Scripts\activate

# On macOS/Linux:
python3 -m venv venv
source venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Run the Django development server:

```bash
python manage.py runserver 127.0.0.1:8000
```

The backend will be available at `http://127.0.0.1:8000`.

---

### 2. Frontend Setup

Open a separate terminal window and navigate to the `frontend` directory:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## API Endpoints Reference

### 1. `GET /issues`
Returns all issues. Supports optional query parameters.

**Query Parameters:**
- `status` (`open` | `in_progress` | `resolved`)
- `category` (`infrastructure` | `cleanliness` | `electricity` | `water` | `internet` | `security` | `academic` | `other`)

**Examples:**
```text
GET /issues
GET /issues?status=open
GET /issues?category=water
GET /issues?status=open&category=infrastructure
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Broken streetlight near Block C",
    "description": "Streetlight has been off for a week, unsafe at night.",
    "category": "infrastructure",
    "status": "open",
    "reported_by": "anonymous",
    "created_at": "2026-08-08T10:00:00"
  }
]
```

---

### 2. `POST /issues`
Creates a new issue.

**Request Body:**
```json
{
  "title": "Broken classroom fan",
  "description": "The fan in Hall B is vibrating loudly.",
  "category": "electricity",
  "reported_by": "anonymous"
}
```

**Auto-generated Fields:**
- `id` (Unique auto-incrementing integer)
- `status` (Defaults to `"open"`)
- `created_at` (Current ISO timestamp)

**Response (201 Created):**
```json
{
  "id": 4,
  "title": "Broken classroom fan",
  "description": "The fan in Hall B is vibrating loudly.",
  "category": "electricity",
  "status": "open",
  "reported_by": "anonymous",
  "created_at": "2026-08-08T11:45:00"
}
```

---

### 3. `PUT /issues/<id>`
Updates an existing issue's `status`, `title`, `description`, or `category`.

**Request Body:**
```json
{
  "status": "in_progress"
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "Broken streetlight near Block C",
  "description": "Streetlight has been off for a week, unsafe at night.",
  "category": "infrastructure",
  "status": "in_progress",
  "reported_by": "anonymous",
  "created_at": "2026-08-08T10:00:00"
}
```

---

### 4. `DELETE /issues/<id>`
Deletes an issue by its ID.

**Response (200 OK):**
```json
{
  "message": "Issue deleted successfully"
}
```

*(Returns `404 Not Found` if the issue ID does not exist)*

---

## Data Persistence

All issues are read from and written to `backend/issues.json`.
- When creating, updating, or deleting issues, the backend immediately commits the changes to `backend/issues.json`.
- Restarting the backend server or refreshing the frontend retains all data accurately.
