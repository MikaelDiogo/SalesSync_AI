import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Dashboard from '../pages/Dashboard';
import ClientMeetings from '../pages/ClientMeetings';
import AnalysisDetail from '../pages/AnalysisDetail';
import ManualUpload from '../pages/ManualUpload';
import Notifications from '../pages/Notifications';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cliente/:slug" element={<ClientMeetings />} />
        <Route path="/analise/:id" element={<AnalysisDetail />} />
        <Route path="/upload" element={<ManualUpload />} />
        <Route path="/notificacoes" element={<Notifications />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
