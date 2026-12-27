import getCurrentUser from "@/app/actions/getCurrentUser";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

interface IParams {
  listingId?: string;
}

export async function POST(request: Request, { params }: { params: IParams }) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.error();
  }

  const { listingId } = params;

  if (!listingId || typeof listingId !== "string") {
    throw new Error("Invalid Id");
  }

  const favoriteIds = Array.from(
    new Set([...(currentUser.favoriteIds || []), listingId])
  );

  const supabase = getSupabase();
  const { data: user, error } = await supabase
    .from("users")
    .update({
      favoriteIds,
      updatedAt: new Date().toISOString(),
    })
    .eq("id", currentUser.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(user);
}

export async function DELETE(
  request: Request,
  { params }: { params: IParams }
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.error();
  }

  const { listingId } = params;

  if (!listingId || typeof listingId !== "string") {
    throw new Error("Invalid Id");
  }

  let favoriteIds = [...(currentUser.favoriteIds || [])];
  favoriteIds = favoriteIds.filter((id) => id !== listingId);

  const supabase = getSupabase();
  const { data: user, error } = await supabase
    .from("users")
    .update({
      favoriteIds,
      updatedAt: new Date().toISOString(),
    })
    .eq("id", currentUser.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(user);
}
