# Smart Assessment & Assignment Management Portal

A modern, responsive frontend-only web application for educational institutions. Built with React, React Router, and Recharts — featuring Kahoot-style PIN-based quiz access, assignment management, and performance analytics.

## Features

### Teacher Portal
- Dashboard with stats, charts, and recent submissions
- Create, edit, and delete assignments
- Review and grade student submissions
- Create MCQ tests with auto-generated 6-digit PINs
- Upload MCQ question files (simulated with 50 pre-loaded questions)
- Analytics dashboard with score distribution, performance charts, and detailed results

### Student Portal
- Dashboard with assignments, quiz access, and performance overview
- View and submit assignments via simulated file upload
- **Kahoot-style PIN entry** to join live quizzes
- Timed MCQ test with question navigation and answer review
- Detailed results with scores, percentages, correct/incorrect breakdown, and charts

### General
- Login with role-based access control (Teacher / Student)
- Role selection screen
- Notifications system
- Profile pages
- Search and filter across assignments, submissions, and tests
- Fully responsive design for mobile and desktop

## Demo Credentials

| Role    | Email               | Password    |
|---------|---------------------|-------------|
| Teacher | teacher@school.edu  | teacher123  |
| Student | student@school.edu  | student123  |

**Demo Quiz PINs:** `482917` or `739204`

## Tech Stack

- **React 18** with Vite
- **React Router 6** for navigation
- **Recharts** for data visualization
- **Lucide React** for icons
- **LocalStorage** for data persistence
- Dummy JSON data with mock API layer

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/       # Shared UI (Layout, Modal, FileUpload, ProtectedRoute)
├── context/        # AppContext for global state management
├── data/           # Dummy JSON data files
├── pages/
│   ├── auth/       # Login, Role Selection
│   ├── teacher/    # Teacher dashboard, assignments, tests, analytics
│   └── student/    # Student dashboard, join quiz, quiz, results
├── services/       # Mock API with localStorage persistence
└── index.css       # Global styles and design system
```
