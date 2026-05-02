import { AdminShell } from "../../components/admin/AdminShell";

export const metadata = {
  title: "Platform admin — Tawlah",
  description: "Platform administration",
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
