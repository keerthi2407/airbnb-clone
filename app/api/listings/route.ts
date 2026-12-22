import getCurrentUser from "@/app/actions/getCurrentUser";
import { safeParseJson } from "@/lib/parseRequestJson";
import { getSupabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.error();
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

  if (
    !title ||
    !description ||
    !finalImage ||
    !category ||
    !roomCount ||
    !bathroomCount ||
    !guestCount ||
    !location?.value ||
    !price
  ) {
    return NextResponse.json(
      { error: "All listing fields are required" },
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

  return NextResponse.json(listing);
}
