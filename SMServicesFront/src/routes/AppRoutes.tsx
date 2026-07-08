import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Dashboard from '../pages/Dashboard';
import ClientMeetings from '../pages/ClientMeetings';
import AnalysisDetail from '../pages/AnalysisDetail';
import SendBot from '../pages/SendBot';
import ManualUpload from '../pages/ManualUpload';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cliente/:slug" element={<ClientMeetings />} />
        <Route path="/analise/:id" element={<AnalysisDetail />} />
        <Route path="/bot/novo" element={<SendBot />} />
        <Route path="/upload" element={<ManualUpload />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
