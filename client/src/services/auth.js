import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export async function getSession() {
  if (!supabase) {
    throw new Error("Staff authentication is not configured.");
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const role = data.session?.user?.app_metadata?.role;
  if (!data.session || (role !== "staff" && role !== "admin")) {
    return null;
  }
  return data.session;
}

export async function signInStaff(email, password) {
  if (!supabase) {
    throw new Error("Staff authentication is not configured.");
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const role = data.user?.app_metadata?.role;
  if (role !== "staff" && role !== "admin") {
    await supabase.auth.signOut();
    throw new Error("This account is not authorized for staff access.");
  }
  return data.session;
}

export async function signOutStaff() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export function isStaffSession(session) {
  const role = session?.user?.app_metadata?.role;
  return role === "staff" || role === "admin";
}

export function onAuthStateChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}
