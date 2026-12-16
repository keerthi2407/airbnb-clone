import { getDemoListingById } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";

interface IParams {
  listingId?: string;
}

export default async function getListingById(params: IParams) {
  try {
    const { listingId } = params;

    if (!listingId) {
      return null;
    }

    if (listingId.startsWith("demo-")) {
      return getDemoListingById(listingId);
    }

    const supabase = getSupabase();
    const { data: listing, error } = await supabase
      .from("listings")
      .select("*, user:users(*)")
      .eq("id", listingId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!listing) {
      return null;
    }

    const user = (listing as any).user;

    return {
      ...listing,
      createdAt: new Date(listing.createdAt).toISOString(),
      user: {
        ...user,
        createdAt: new Date(user.createdAt).toISOString(),
        updatedAt: new Date(user.updatedAt).toISOString(),
        emailVerified: user.emailVerified
          ? new Date(user.emailVerified).toISOString()
          : null,
      },
    };
  } catch {
    return getDemoListingById(params.listingId || "");
  }
}
