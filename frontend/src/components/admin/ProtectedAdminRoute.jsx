import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import SEO from '../SEO';
import { getCurrentAdminApi, getStoredToken, logoutAdminApi } from '../../services/api';

const AdminAuthContext = createContext(null);

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

export default function ProtectedAdminRoute() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    async function verify() {
      const token = getStoredToken();
      if (!token) {
        if (active) setChecking(false);
        return;
      }
      try {
        const res = await getCurrentAdminApi();
        if (active) setAdmin(res.admin);
      } catch {
        await logoutAdminApi();
        if (active) setAdmin(null);
      } finally {
        if (active) setChecking(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF9F5] text-sm text-[#6B5E68]">
        <SEO title="Verifying Session" />
        Verifying administrator session...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <AdminAuthContext.Provider value={{ admin, setAdmin }}>
      <Outlet />
    </AdminAuthContext.Provider>
  );
}
