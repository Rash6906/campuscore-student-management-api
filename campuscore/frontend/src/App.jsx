import { Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import RegisterStudent from './pages/RegisterStudent.jsx';
import StudentDirectory from './pages/StudentDirectory.jsx';
import StudentProfile from './pages/StudentProfile.jsx';
import Analytics from './pages/Analytics.jsx';
import ApiExplorer from './pages/ApiExplorer.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="register" element={<RegisterStudent />} />
        <Route path="students" element={<StudentDirectory />} />
        <Route path="students/:id" element={<StudentProfile />} />
        <Route path="students/:id/edit" element={<RegisterStudent />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="api-explorer" element={<ApiExplorer />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
