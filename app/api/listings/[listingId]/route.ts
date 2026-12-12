import { NextResponse } from "next/server";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { getSupabase } from "@/lib/supabase";

interface IParams {
  listingId?: string;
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

  const supabase = getSupabase();
  const { data: listing, error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("userId", currentUser.id)
    .select("*");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(listing);
}
