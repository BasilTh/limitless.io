/**
 * Root page — Server Component redirect.
 *
 * Auth logic:
 *   - Authenticated → send to /dashboard (game shell — built in Direction 3)
 *   - Unauthenticated → send to /login
 *
 * The middleware also handles unauthenticated redirects for protected routes,
 * but this covers the root "/" case explicitly.
 */

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function RootPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
