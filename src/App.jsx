import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/auth/Login';
import RoleSelect from './pages/auth/RoleSelect';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherAssignments from './pages/teacher/TeacherAssignments';
import TeacherSubmissions from './pages/teacher/TeacherSubmissions';
import TeacherTests from './pages/teacher/TeacherTests';
import TeacherAnalytics from './pages/teacher/TeacherAnalytics';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAssignments from './pages/student/StudentAssignments';
import JoinQuiz from './pages/student/JoinQuiz';
import QuizPage from './pages/student/QuizPage';
import StudentResults from './pages/student/StudentResults';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/role-select" element={<RoleSelect />} />

          <Route path="/teacher" element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<TeacherDashboard />} />
            <Route path="assignments" element={<TeacherAssignments />} />
            <Route path="submissions" element={<TeacherSubmissions />} />
            <Route path="tests" element={<TeacherTests />} />
            <Route path="analytics" element={<TeacherAnalytics />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route path="/student" element={
            <ProtectedRoute allowedRoles={['student']}>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<StudentDashboard />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="results" element={<StudentResults />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route path="/student/join" element={
            <ProtectedRoute allowedRoles={['student']}>
              <JoinQuiz />
            </ProtectedRoute>
          } />

          <Route path="/student/quiz" element={
            <ProtectedRoute allowedRoles={['student']}>
              <QuizPage />
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
