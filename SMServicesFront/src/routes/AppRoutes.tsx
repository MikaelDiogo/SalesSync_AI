import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import ClientSelect from '../pages/ClientSelect';
import Dashboard from '../pages/Dashboard';
import ClientMeetings from '../pages/ClientMeetings';
import Notifications from '../pages/Notifications';
import Integrations from '../pages/Integrations';
import AnalysisDetail from '../pages/AnalysisDetail';
import ManualUpload from '../pages/ManualUpload';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Home — no company context */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<ClientSelect />} />
        <Route path="/upload" element={<ManualUpload />} />
        <Route path="/analise/:id" element={<AnalysisDetail />} />
      </Route>

      {/* Company context — slug in URL */}
      <Route path="/:slug" element={<AppLayout />}>
        <Route path="dashboard"    element={<Dashboard />} />
        <Route path="reunioes"     element={<ClientMeetings />} />
        <Route path="notificacoes" element={<Notifications />} />
        <Route path="integracoes"  element={<Integrations />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
