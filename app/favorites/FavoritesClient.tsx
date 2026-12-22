"use client";

import { useTranslations } from "next-intl";
import Container from "@/components/Container";
import Heading from "@/components/Heading";
import ListingCard from "@/components/listing/ListingCard";
import { SafeUser, SafeWishlist, safeListing } from "@/types";
import axios from "axios";
import React, { useEffect, useMemo, useState } from "react";
import { AiOutlinePlus } from "react-icons/ai";
import { toast } from "react-toastify";

type Props = {
  listings: safeListing[];
  currentUser?: SafeUser | null;
};

function FavoritesClient({ listings, currentUser }: Props) {
  const t = useTranslations("Pages");
  const [wishlists, setWishlists] = useState<SafeWishlist[]>([]);
  const [activeWishlistId, setActiveWishlistId] = useState<string>("all");
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    axios
      .get("/api/wishlists")
      .then((res) => setWishlists(Array.isArray(res.data) ? res.data : []))
      .catch(() => setWishlists([]));
  }, []);

  const handleCreateWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsCreating(true);
    try {
      const res = await axios.post("/api/wishlists", { name: newName.trim() });
      setWishlists((prev) => [res.data, ...prev]);
      setNewName("");
      toast.success(t("wishlistCreated"));
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not create wishlist");
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleInWishlist = async (
    wishlistId: string,
    listingId: string
  ) => {
    try {
      const res = await axios.patch("/api/wishlists", {
        wishlistId,
        listingId,
      });
      setWishlists((prev) =>
        prev.map((w) => (w.id === wishlistId ? res.data : w))
      );
      toast.success(t("wishlistUpdated"));
    } catch {
      toast.error("Could not update wishlist");
    }
  };

  const displayedListings = useMemo(() => {
    if (activeWishlistId === "all") return listings;
    const found = wishlists.find((w) => w.id === activeWishlistId);
    if (!found) return listings;
    return listings.filter((l) => found.listingIds.includes(l.id));
  }, [listings, wishlists, activeWishlistId]);

  return (
    <Container>
      <div className="flex flex-col gap-6">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <Heading
            title={t("wishlistsTitle")}
            subtitle={t("wishlistsSubtitle")}
          />
          <form onSubmit={handleCreateWishlist} className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t("newCollectionPlaceholder")}
              className="border border-neutral-300 rounded-full px-4 py-2 text-sm outline-none focus:border-black"
            />
            <button
              type="submit"
              disabled={isCreating}
              className="flex items-center gap-1.5 bg-neutral-900 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-neutral-800 transition"
            >
              <AiOutlinePlus size={16} />
              <span>{t("create")}</span>
            </button>
          </form>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveWishlistId("all")}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition shrink-0 ${
              activeWishlistId === "all"
                ? "bg-powder text-neutral-900 border-slate-muted"
                : "bg-pearl text-neutral-700 border-silver hover:bg-powder/35"
            }`}
          >
            {t("allFavorites", { count: listings.length })}
          </button>
          {wishlists.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setActiveWishlistId(w.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition shrink-0 ${
                activeWishlistId === w.id
                  ? "bg-powder text-neutral-900 border-slate-muted"
                  : "bg-pearl text-neutral-700 border-silver hover:bg-powder/35"
              }`}
            >
              {w.name} ({w.listingIds.length})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
          {displayedListings.map((listing) => (
            <div key={listing.id} className="flex flex-col gap-2">
              <ListingCard currentUser={currentUser} data={listing} />
              {wishlists.length > 0 && (
                <select
                  aria-label="Add to wishlist collection"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleToggleInWishlist(e.target.value, listing.id);
                    }
                  }}
                  className="text-xs border border-silver rounded-lg px-2.5 py-1.5 bg-pearl text-neutral-700 outline-none"
                >
                  <option value="">{t("addRemoveCollection")}</option>
                  {wishlists.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.listingIds.includes(listing.id) ? "✓ " : ""}
                      {w.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

export default FavoritesClient;
