import { Outlet } from 'react-router-dom';
import AdPlaceholder from './AdPlaceholder';
import AnnouncementBar from './AnnouncementBar';
import Footer from './Footer';
import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F5] text-[#292329]">
      <AnnouncementBar />
      <Navbar />
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <AdPlaceholder slot="header" />
      </div>
      <main className="flex-1">{children || <Outlet />}</main>
      <Footer />
    </div>
  );
}
