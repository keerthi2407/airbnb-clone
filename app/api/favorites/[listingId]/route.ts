import getCurrentUser from "@/app/actions/getCurrentUser";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

interface IParams {
  listingId?: string;
}

// Serialize concurrent favorite toggles per user so rapid heart clicks never overwrite each other
const globalForFavQueue = globalThis as unknown as {
  __favQueue?: Map<string, Promise<any>>;
};

function runSerialized<T>(userId: string, fn: () => Promise<T>): Promise<T> {
  if (!globalForFavQueue.__favQueue) {
    globalForFavQueue.__favQueue = new Map();
  }
  const prev = globalForFavQueue.__favQueue.get(userId) ?? Promise.resolve();
  const next = prev.catch(() => {}).then(fn);
  globalForFavQueue.__favQueue.set(userId, next);
  return next.finally(() => {
    if (globalForFavQueue.__favQueue?.get(userId) === next) {
      globalForFavQueue.__favQueue.delete(userId);
    }
  });
}

export async function POST(request: Request, { params }: { params: IParams }) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { listingId } = params;

  if (!listingId || typeof listingId !== "string") {
    return NextResponse.json({ error: "Invalid Id" }, { status: 400 });
  }

  return runSerialized(currentUser.id, async () => {
    const supabase = getSupabase();
    const { data: freshUser, error: fetchError } = await supabase
      .from("users")
      .select("favoriteIds")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const freshFavs = freshUser?.favoriteIds;
    const existingIds: string[] = Array.isArray(freshFavs)
      ? freshFavs
      : Array.isArray(currentUser.favoriteIds)
      ? currentUser.favoriteIds
      : [];

    const favoriteIds = Array.from(new Set([...existingIds, listingId]));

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
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: IParams }
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { listingId } = params;

  if (!listingId || typeof listingId !== "string") {
    return NextResponse.json({ error: "Invalid Id" }, { status: 400 });
  }

  return runSerialized(currentUser.id, async () => {
    const supabase = getSupabase();
    const { data: freshUser, error: fetchError } = await supabase
      .from("users")
      .select("favoriteIds")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const freshFavs = freshUser?.favoriteIds;
    const existingIds: string[] = Array.isArray(freshFavs)
      ? freshFavs
      : Array.isArray(currentUser.favoriteIds)
      ? currentUser.favoriteIds
      : [];

    const favoriteIds = existingIds.filter((id) => id !== listingId);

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
  });
}
