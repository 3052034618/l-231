import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RequireAuth, GuestRoute } from '@/routes';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Allocation from '@/pages/Allocation';
import Checkin from '@/pages/Checkin';
import Repair from '@/pages/Repair';
import Inspection from '@/pages/Inspection';
import Utility from '@/pages/Utility';
import Checkout from '@/pages/Checkout';
import Permissions from '@/pages/Permissions';
import Profile from '@/pages/Profile';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/allocation" element={<Allocation />} />
          <Route path="/checkin" element={<Checkin />} />
          <Route path="/repair" element={<Repair />} />
          <Route path="/inspection" element={<Inspection />} />
          <Route path="/utility" element={<Utility />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/permissions" element={<Permissions />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
