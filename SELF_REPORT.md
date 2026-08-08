# CampusFix — Internship Assignment Self-Report

## 1. What did you complete?

### Completed
- **Backend GET API (`GET /issues`)**: Returns all issues, supports query parameters (`?status=...`, `?category=...`), and implements recent-first sorting (`created_at`).
- **Backend POST API (`POST /issues`)**: Creates a new issue, automatically generates unique ID, defaults status to `open`, adds ISO timestamp, and validates all required fields and categories.
- **Backend PUT API (`PUT /issues/<id>`)**: Updates issue status, title, description, and/or category with input validation and 404 handling.
- **Backend DELETE API (`DELETE /issues/<id>`)**: Removes an issue by ID with 404 verification and returns success status.
- **JSON File Persistence (`backend/issues.json`)**: All CRUD operations read and persist directly to `backend/issues.json` without in-memory state loss.
- **CORS Support**: Configured `django-cors-headers` to allow requests from `http://localhost:5173` and `http://127.0.0.1:5173`.
- **React Frontend**: Built using React 18 and Vite.
- **Dashboard Statistics**: Dynamically computes Total Issues, Open, In Progress, and Resolved counts from the live dataset.
- **Issue Creation Form**: Includes form fields (Title, Description, Category dropdown, Reported By with 'anonymous' default), client-side validation, loading indicator, and success message.
- **Issue Listing & Cards**: Clean cards showing title, description, category badge, status badge, reporter, created date, inline status updater, and delete button.
- **Status Updates**: Instant status dropdown on cards that invokes `PUT /issues/<id>` and updates dashboard metrics and UI without full page refresh.
- **Category & Status Filtering**: Real-time filtering with server query integration and a "Clear Filters" button.
- **Delete Functionality**: Delete confirmation alert followed by `DELETE /issues/<id>` call, removing the item from UI and refreshing statistics.
- **Error & Loading States**: Displays "Loading issues...", backend connection error states with retry, and empty state message when no issues match.
- **Responsive Layout**: Designed with Tailwind CSS utility classes, tested for desktop, tablet, and mobile displays.
- **Recent-First Sorting**: Issues are returned and displayed newest-first.
- **Basic Auth (Stretch Goal)**: Implemented dummy authentication session allowing login/logout, protecting issue submission and status modification.
- **Production Deployment Structure (Stretch Goal)**: Added `.gitignore`, `backend/Procfile`, and `backend/.env.example` ready for cloud deployment.

### Partially Completed
- *None*. All core requirements and stretch goals were fully completed.

### Not Completed
- *None*. All requirements specified in the prompt have been implemented.

---

## 2. Approach and Design Decisions

### Why Django
I selected Python and Django because of its clean routing structure, robust request/response cycle, and straightforward middleware support for CORS. Since the assignment explicitly required file-based JSON persistence instead of a relational database ORM, Django's view functions and Python's native `json` module made it simple to write clean, maintainable helper functions (`load_issues`, `save_issues`, `get_issue_by_id`) without unnecessary database migrations or ORM overhead.

### API & JSON Persistence Design
- **Helper Functions**: The backend separates file I/O into `load_issues()` and `save_issues(issues)` helpers referencing `backend/issues.json`.
- **Atomic Operations**: Each request reads the current file state, performs the validation or modification in memory, and writes the complete formatted JSON list back to disk.
- **Error Handling**: The backend returns standard HTTP response codes (`200`, `201`, `400`, `404`) with JSON error payloads (`{"error": "..."}`) for consistent client error handling.

### Frontend Architecture
- **Separation of Concerns**: Kept the API logic isolated inside `src/services/api.js`. Components do not hardcode fetch URLs.
- **Component Hierarchy**:
  ```text
  App (Global State, Filters, Stats Computation, Toast)
   ├── Header (Branding & Node Status)
   ├── Stats (Dynamic 4-card metric overview)
   ├── IssueForm (Creation form with client-side validation)
   ├── IssueFilters (Status & Category dropdown filters + Clear button)
   └── IssueList (Loading/Error/Empty states & card renderer)
         └── IssueCard (Category & status badges, status dropdown, delete button)
  ```
- **Optimistic/Immediate UI**: When a user changes the status or deletes an issue, local state updates immediately alongside server sync for a snappy user experience.

---

## 3. AI Assistance

I used AI assistance to accelerate boilerplate generation, API structure, React component scaffolding, Tailwind styling, and test verification. I verified every requirement against the assignment prompt, tested all API endpoints manually and automatically, confirmed data persistence in `backend/issues.json`, and refined the user experience to ensure reliable performance.

---

## 4. What would you improve with more time?

With additional development time beyond the 1-hour constraint, the following enhancements could be made:
1. **Concurrency and File Locking**: Implement file locking (such as `filelock` or atomic temporary file replacement) on `issues.json` to prevent race conditions during simultaneous write requests.
2. **Relational Database Migration**: Transition to SQLite/PostgreSQL with Django ORM for enterprise scalability, indexing, and transactional integrity.
3. **User Authentication & Role-Based Access Control (RBAC)**: Allow students to report issues and campus facility managers/admins to triage and resolve them.
4. **Attachments & Media**: Enable photo uploads (e.g. broken streetlight pictures) stored locally or via S3-compatible cloud storage.
5. **Search & Pagination**: Full-text search on issue titles/descriptions and cursor-based pagination for large datasets.
6. **Automated Unit & E2E Tests**: Comprehensive test suite using Pytest for Django views and Vitest/Playwright for React UI testing.

---

## 5. Challenges

- **JSON Concurrency & ID Generation**: In a stateless JSON file backend, calculating unique IDs requires safely finding the max ID among existing records (`max([i['id'] for i in issues], default=0) + 1`).
- **CORS Configuration**: Ensuring preflight `OPTIONS` requests and JSON header definitions (`Content-Type: application/json`) work seamlessly across both `127.0.0.1:5173` and `localhost:5173`.
- **Synchronizing Filter State with Dynamic Stats**: Ensuring that applying filters only filters the list view while the top dashboard cards continue to reflect global campus totals.
