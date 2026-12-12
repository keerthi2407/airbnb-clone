import { getSupabase } from "@/lib/supabase";
import getCurrentUser from "./getCurrentUser";

export default async function getFavoriteListings() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || !currentUser.favoriteIds?.length) {
      return [];
    }

    const supabase = getSupabase();
    const { data: favorites, error } = await supabase
      .from("listings")
      .select("*")
      .in("id", currentUser.favoriteIds);

    if (error) {
      throw new Error(error.message);
    }

    const safeFavorite = (favorites || []).map((favorite) => ({
      ...favorite,
      createdAt: new Date(favorite.createdAt).toISOString(),
    }));

    return safeFavorite;
  } catch (error: any) {
    throw new Error(error.message);
  }
}
