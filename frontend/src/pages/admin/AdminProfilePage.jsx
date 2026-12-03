import SEO from '../../components/SEO';
import { useAdminAuth } from '../../components/admin/ProtectedAdminRoute';

export default function AdminProfilePage() {
  const { admin } = useAdminAuth();

  return (
    <section className="rounded-3xl bg-white border border-[#A66B83]/15 p-8 space-y-5 shadow-xs">
      <SEO title="Admin Profile" />
      <h1 className="font-editorial text-3xl font-semibold text-[#292329]">
        Admin Profile
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div className="rounded-2xl bg-[#FFF9F5] border border-[#F8EDEF] p-4">
          <p className="text-xs text-[#6B5E68]">Name</p>
          <p className="font-semibold text-[#292329] mt-0.5">{admin?.name}</p>
        </div>
        <div className="rounded-2xl bg-[#FFF9F5] border border-[#F8EDEF] p-4">
          <p className="text-xs text-[#6B5E68]">Email</p>
          <p className="font-semibold text-[#292329] mt-0.5">{admin?.email}</p>
        </div>
        <div className="rounded-2xl bg-[#FFF9F5] border border-[#F8EDEF] p-4">
          <p className="text-xs text-[#6B5E68]">Role</p>
          <p className="font-semibold text-[#A66B83] capitalize mt-0.5">{admin?.role}</p>
        </div>
        <div className="rounded-2xl bg-[#FFF9F5] border border-[#F8EDEF] p-4">
          <p className="text-xs text-[#6B5E68]">Authentication</p>
          <p className="font-semibold text-[#292329] mt-0.5">Verified JWT Session</p>
        </div>
      </div>
    </section>
  );
}
