import getCurrentUser from "@/app/actions/getCurrentUser";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function PATCH(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await safeParseJson(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const body = parsed.data;
  const { name, image, bio, phone } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("users")
    .update({
      name: name.trim(),
      image: image || null,
      bio: bio?.trim() || null,
      phone: phone?.trim() || null,
      updatedAt: new Date().toISOString(),
    })
    .eq("id", currentUser.id)
    .select("id, name, email, image, bio, phone, createdAt, updatedAt")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
