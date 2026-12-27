import ClientOnly from "@/components/ClientOnly";
import EmptyState from "@/components/EmptyState";
import HomeClient from "@/components/HomeClient";
import getCurrentUser from "./actions/getCurrentUser";
import getListings, { IListingsParams } from "./actions/getListings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface HomeProps {
  searchParams: IListingsParams;
}

export default async function Home({ searchParams }: HomeProps) {
  const [listings, currentUser] = await Promise.all([
    getListings(searchParams),
    getCurrentUser(),
  ]);

  if (listings.length === 0) {
    return (
      <ClientOnly>
        <EmptyState showReset />
      </ClientOnly>
    );
  }

  // Strip heavy unused fields (descriptions, multi-image galleries, amenities)
  // before serializing props to the client component so the homepage HTML is much smaller & faster.
  const slimListings = listings.map((item: any) => ({
    id: item.id,
    title: item.title,
    description: "",
    imageSrc:
      typeof item.imageSrc === "string" && item.imageSrc.startsWith("data:")
        ? `/api/listings/${item.id}/image`
        : item.imageSrc,
    createdAt: item.createdAt,
    category: item.category,
    roomCount: item.roomCount,
    bathroomCount: item.bathroomCount,
    guestCount: item.guestCount,
    locationValue: item.locationValue,
    userId: item.userId,
    price: item.price,
    rating: item.rating ?? null,
    isGuestFavourite: Boolean(item.isGuestFavourite),
    section: item.section,
  }));

  return (
    <ClientOnly>
      <HomeClient listings={slimListings} currentUser={currentUser} />
    </ClientOnly>
  );
}
