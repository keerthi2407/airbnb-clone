import { getSupabase } from "@/lib/supabase";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { getServerSession } from "next-auth/next";

export async function getSession() {
  return await getServerSession(authOptions);
}

export default async function getCurrentUser() {
  try {
    const session = await getSession();

    if (!session?.user?.email) {
      return null;
    }

    const supabase = getSupabase();
    const { data: currentUser, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", session.user.email as string)
      .maybeSingle();

    if (error || !currentUser) {
      return null;
    }

    return {
      ...currentUser,
      createdAt: new Date(currentUser.createdAt).toISOString(),
      updatedAt: new Date(currentUser.updatedAt).toISOString(),
      emailVerified: currentUser.emailVerified
        ? new Date(currentUser.emailVerified).toISOString()
        : null,
    };
  } catch (error: any) {
    console.log(
      "🚀 ~ file: getCurrentUser.ts:13 ~ getCurrentUser ~ error:",
      error
    );
    return null;
  }
}
