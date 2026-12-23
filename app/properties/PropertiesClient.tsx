"use client";

import { useTranslations } from "next-intl";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Heading from "@/components/Heading";
import ListingCard from "@/components/listing/ListingCard";
import EditListingModal from "@/components/models/EditListingModal";
import { SafeUser, safeListing } from "@/types";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

type Props = {
  listings: safeListing[];
  currentUser?: SafeUser | null;
};

function PropertiesClient({ listings, currentUser }: Props) {
  const t = useTranslations("Pages");
  const router = useRouter();
  const [items, setItems] = useState<safeListing[]>(listings);
  const [deletingId, setDeletingId] = useState("");
  const [editingListing, setEditingListing] = useState<safeListing | null>(
    null
  );

  useEffect(() => {
    setItems(listings);
  }, [listings]);

  const onDelete = useCallback(
    (id: string) => {
      setDeletingId(id);

      axios
        .delete(`/api/listings/${id}`)
        .then(() => {
          setItems((prev) => prev.filter((l) => l.id !== id));
          toast.info(t("listingDeleted"));
          router.refresh();
        })
        .catch((error) => {
          if (error?.response?.status === 404) {
            setItems((prev) => prev.filter((l) => l.id !== id));
            toast.info("Property was already removed.");
            router.refresh();
            return;
          }
          toast.error(
            error?.response?.data?.error || "Could not delete property"
          );
        })
        .finally(() => {
          setDeletingId("");
        });
    },
    [router, t]
  );

  return (
    <Container>
      <EditListingModal
        listing={editingListing}
        onClose={() => setEditingListing(null)}
      />
      <Heading title={t("propertiesTitle")} subtitle={t("propertiesSubtitle")} />
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
        {items.map((listing) => (
          <div key={listing.id} className="flex flex-col gap-2">
            <ListingCard
              data={listing}
              actionId={listing.id}
              onAction={onDelete}
              disabled={deletingId === listing.id}
              actionLabel={t("deleteProperty")}
              currentUser={currentUser}
            />
            <Button
              outline
              small
              label={t("editProperty")}
              onClick={() => setEditingListing(listing)}
            />
          </div>
        ))}
      </div>
    </Container>
  );
}

export default PropertiesClient;
