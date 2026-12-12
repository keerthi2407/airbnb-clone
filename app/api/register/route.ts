import { getSupabase } from "@/lib/supabase";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { email, name, password } = body;

  const hashedPassword = await bcrypt.hash(password, 12);

  const supabase = getSupabase();
  const { data: user, error } = await supabase
    .from("users")
    .insert({
      email,
      name,
      hashedPassword,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(user);
}
