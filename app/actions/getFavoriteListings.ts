import { getDemoListingById } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";
import getCurrentUser from "./getCurrentUser";

export default async function getFavoriteListings() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || !currentUser.favoriteIds?.length) {
      return [];
    }

    const uniqueIds: string[] = Array.from(
      new Set(
        (currentUser.favoriteIds as unknown[]).filter(
          (id: unknown): id is string => typeof id === "string" && id.length > 0
        )
      )
    );

    const demoIds = uniqueIds.filter((id) => id.startsWith("demo-"));
    const dbIds = uniqueIds.filter((id) => !id.startsWith("demo-"));

    const demoFavorites = demoIds
      .map((id) => getDemoListingById(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map(({ user: _user, imageGallery: _gallery, ...rest }) => rest);

    let safeDbFavorites: any[] = [];
    if (dbIds.length > 0) {
      const supabase = getSupabase();
      const { data: favorites, error } = await supabase
        .from("listings")
        .select(
          'id, title, description, "imageSrc", "listingType", "createdAt", category, "propertyType", "roomCount", "bathroomCount", "guestCount", "locationValue", city, amenities, rating, price, "userId"'
        )
        .in("id", dbIds);

      if (!error && favorites) {
        safeDbFavorites = favorites.map((favorite) => ({
          ...favorite,
          imageSrc:
            typeof favorite.imageSrc === "string" &&
            favorite.imageSrc.startsWith("data:")
              ? `/api/listings/${favorite.id}/image`
              : favorite.imageSrc,
          createdAt: new Date(favorite.createdAt).toISOString(),
        }));
      }
    }

    return [...safeDbFavorites, ...demoFavorites];
  } catch {
    return [];
  }
}
