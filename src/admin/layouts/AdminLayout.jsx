
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-[#050D18] text-white">
      <AdminSidebar />

      <main className="min-h-screen md:ml-64 p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
