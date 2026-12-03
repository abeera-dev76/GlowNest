import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import AdminLayout from './components/admin/AdminLayout';
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute';
import AboutPage from './pages/AboutPage';
import ArticlePage from './pages/ArticlePage';
import BlogPage from './pages/BlogPage';
import CategoryPage from './pages/CategoryPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';
import SitemapPage from './pages/SitemapPage';
import AdminArticlesPage from './pages/admin/AdminArticlesPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminMessagesPage from './pages/admin/AdminMessagesPage';
import AdminNewslettersPage from './pages/admin/AdminNewslettersPage';
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public Website Routes (PublicLayout) */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<ArticlePage />} />

          {/* Category routes */}
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route
            path="/beauty-skincare"
            element={<CategoryPage forcedSlug="beauty-skincare" />}
          />
          <Route path="/haircare" element={<CategoryPage forcedSlug="haircare" />} />
          <Route path="/makeup" element={<CategoryPage forcedSlug="makeup" />} />
          <Route path="/fashion" element={<CategoryPage forcedSlug="fashion" />} />
          <Route path="/self-care" element={<CategoryPage forcedSlug="self-care" />} />
          <Route
            path="/lifestyle-wellness"
            element={<CategoryPage forcedSlug="lifestyle-wellness" />}
          />

          {/* Editorial & Legal Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
          <Route path="/terms-and-conditions" element={<LegalPage type="terms" />} />
          <Route path="/disclaimer" element={<LegalPage type="disclaimer" />} />
          <Route path="/sitemap" element={<SitemapPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Independent Admin Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin/dashboard" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="articles" element={<AdminArticlesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="newsletters" element={<AdminNewslettersPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
