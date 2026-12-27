import getCurrentUser from "@/app/actions/getCurrentUser";
import { invalidateListingsCache } from "@/app/actions/getListings";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json(
      { error: "Please log in to create a listing" },
      { status: 401 }
    );
  }

  const parsed = await safeParseJson(request);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const body = parsed.data;
  const {
    title,
    description,
    imageSrc,
    images,
    listingType,
    category,
    propertyType,
    roomCount,
    bathroomCount,
    guestCount,
    location,
    city,
    amenities,
    price,
  } = body;

  const finalImage = imageSrc || (Array.isArray(images) && images[0]) || "";

  const missing: string[] = [];
  if (!category) missing.push("category");
  if (!location?.value) missing.push("location");
  if (!finalImage) missing.push("photo");
  if (!title) missing.push("title");
  if (!description) missing.push("description");
  if (!price || Number(price) <= 0) missing.push("price");

  if (missing.length > 0) {
    return NextResponse.json(
      { error: `Missing required field(s): ${missing.join(", ")}` },
      { status: 400 }
    );
  }

  const supabase = getSupabase();
  const { data: listing, error } = await supabase
    .from("listings")
    .insert({
      title,
      description,
      imageSrc: finalImage,
      images: Array.isArray(images) && images.length > 0 ? images : [finalImage],
      listingType: listingType || "Homes",
      category,
      propertyType:
        typeof propertyType === "string" && propertyType.trim()
          ? propertyType.trim()
          : null,
      roomCount,
      bathroomCount,
      guestCount,
      locationValue: location.value,
      city: typeof city === "string" && city.trim() ? city.trim() : null,
      amenities: Array.isArray(amenities) ? amenities : [],
      price: parseInt(price, 10),
      userId: currentUser.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  invalidateListingsCache();
  return NextResponse.json(listing);
}
