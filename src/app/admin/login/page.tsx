import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { resolveAdminSession } from "@/lib/auth/admin-auth";
import { NextRequest } from "next/server";

export const metadata: Metadata = {
  title: "Admin Sign In | Yehia Mohammed",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default async function AdminLoginPage() {
  const cookieStore = await cookies();
  const access = cookieStore.get("ym_admin_access")?.value;
  const refresh = cookieStore.get("ym_admin_refresh")?.value;

  if (access || refresh) {
    // Route handlers perform the authoritative validation and refresh flow.
    const headers = new Headers();
    if (access) headers.set("cookie", `ym_admin_access=${access}`);
    if (refresh) {
      headers.set(
        "cookie",
        [access ? `ym_admin_access=${access}` : "", `ym_admin_refresh=${refresh}`]
          .filter(Boolean)
          .join("; ")
      );
    }

    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const request = new NextRequest(new URL("/api/admin/auth/session", origin), {
      headers,
    });
    const result = await resolveAdminSession(request);
    if (result.ok) redirect("/admin");
  }

  return <AdminLoginForm />;
}
