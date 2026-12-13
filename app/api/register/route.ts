import { getSupabase } from "@/lib/supabase";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { email, name, password } = body;

  if (!email || !name || !password) {
    return NextResponse.json(
      { error: "Email, name, and password are required" },
      { status: 400 }
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const supabase = getSupabase();
  const { data: user, error } = await supabase
    .from("users")
    .insert({
      email,
      name,
      hashedPassword,
    })
    .select("id, name, email, emailVerified, image, createdAt, updatedAt, favoriteIds")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(user);
}
