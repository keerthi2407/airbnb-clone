import getCurrentUser from "@/app/actions/getCurrentUser";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

interface IParams {
  reservationId?: string;
}

export async function DELETE(
  request: Request,
  { params }: { params: IParams }
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.error();
  }

  const { reservationId } = params;

  if (!reservationId || typeof reservationId !== "string") {
    throw new Error("Invalid Id");
  }

  const supabase = getSupabase();
  const { data: existing, error: fetchError } = await supabase
    .from("reservations")
    .select("id, userId, listing:listings(userId)")
    .eq("id", reservationId)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!existing) {
    return NextResponse.json(null);
  }

  const listingOwnerId = (existing as any).listing?.userId;
  if (
    existing.userId !== currentUser.id &&
    listingOwnerId !== currentUser.id
  ) {
    return NextResponse.error();
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("reservations")
    .delete()
    .eq("id", reservationId)
    .select("*");

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json(deleted);
}
