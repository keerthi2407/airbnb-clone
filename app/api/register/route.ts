import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const parsed = await safeParseJson(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const { email, name, password } = parsed.data;

  if (!email || !name || !password) {
    return NextResponse.json(
      { error: "Email, name, and password are required" },
      { status: 400 }
    );
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedName = String(name).trim();

  const hashedPassword = await bcrypt.hash(password, 12);

  const supabase = getSupabase();
  const { data: user, error } = await supabase
    .from("users")
    .insert({
      email: normalizedEmail,
      name: normalizedName,
      hashedPassword,
    })
    .select("id, name, email, emailVerified, image, createdAt, updatedAt, favoriteIds")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(user);
}
