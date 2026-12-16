import ClientOnly from "@/components/ClientOnly";
import EmptyState from "@/components/EmptyState";
import HomeClient from "@/components/HomeClient";
import getCurrentUser from "./actions/getCurrentUser";
import getListings, { IListingsParams } from "./actions/getListings";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: IListingsParams;
}

export default async function Home({ searchParams }: HomeProps) {
  const listings = await getListings(searchParams);
  const currentUser = await getCurrentUser();

  if (listings.length === 0) {
    return (
      <ClientOnly>
        <EmptyState showReset />
      </ClientOnly>
    );
  }

  return (
    <ClientOnly>
      <HomeClient listings={listings} currentUser={currentUser} />
    </ClientOnly>
  );
}
