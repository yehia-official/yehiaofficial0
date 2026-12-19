import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Admin Sign In | Yehia Mohammed",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
