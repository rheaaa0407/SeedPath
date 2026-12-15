import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";
import type { Role } from "./types";

export type Viewer = { id: string; role: Role };

export const HOME_FOR_ROLE = { founder: "/apply", investor: "/investor" } as const;

/** The logged-in user, or null. The role comes from the database, not from the browser. */
export async function getViewer(): Promise<Viewer | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (!id) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", id)
    .maybeSingle();
  return profile ? { id, role: profile.role as Role } : null;
}

/** Sends visitors to the login page, and the wrong role to their own home page. */
export async function requireViewer(role?: Role): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (role && viewer.role !== role) redirect(HOME_FOR_ROLE[viewer.role]);
  return viewer;
}
