"use client";

import { SafeUser, safeListing } from "@/types";
import dynamic from "next/dynamic";
import React, { useMemo, useRef, useState } from "react";
import { AiOutlineLeft, AiOutlineRight } from "react-icons/ai";
import { BsListUl, BsMap } from "react-icons/bs";
import Container from "./Container";
import ListingCard from "./listing/ListingCard";

const ListingsMap = dynamic(() => import("./ListingsMap"), {
  ssr: false,
});

type SortOption = "newest" | "price_asc" | "price_desc";

type Props = {
  listings: safeListing[];
  currentUser?: SafeUser | null;
};

function ListingCarouselSection({
  title,
  items,
  currentUser,
}: {
  title: string;
  items: safeListing[];
  currentUser?: SafeUser | null;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = (offset: number) => {
    scrollRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
          <span>{title}</span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-powder/70 text-neutral-800 text-xs">
            →
          </span>
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-500)}
            aria-label="Scroll left"
            className="h-8 w-8 rounded-full border border-silver flex items-center justify-center hover:bg-powder/40 hover:shadow-sm transition bg-pearl"
          >
            <AiOutlineLeft size={14} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(500)}
            aria-label="Scroll right"
            className="h-8 w-8 rounded-full border border-silver flex items-center justify-center hover:bg-powder/40 hover:shadow-sm transition bg-pearl"
          >
            <AiOutlineRight size={14} />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-2 scrollbar-none"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="min-w-[220px] w-[220px] sm:min-w-[235px] sm:w-[235px] shrink-0"
          >
            <ListingCard data={item} currentUser={currentUser} />
          </div>
        ))}
      </div>
    </section>
  );
}

function HomeClient({ listings, currentUser }: Props) {
  const [showMap, setShowMap] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyFavourite, setOnlyFavourite] = useState(false);

  const filteredListings = useMemo(() => {
    return listings.filter((item: any) => {
      if (minPrice && item.price < Number(minPrice)) return false;
      if (maxPrice && item.price > Number(maxPrice)) return false;
      if (onlyFavourite && !item.isGuestFavourite) return false;
      return true;
    });
  }, [listings, minPrice, maxPrice, onlyFavourite]);

  const sortedListings = useMemo(() => {
    const copy = [...filteredListings];
    if (sortBy === "price_asc") {
      return copy.sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return copy.sort((a, b) => b.price - a.price);
    }
    return copy;
  }, [filteredListings, sortBy]);

  const hasActiveFilters = Boolean(minPrice || maxPrice || onlyFavourite);

  const recommended = useMemo(
    () =>
      sortedListings.filter(
        (l: any) => l.isGuestFavourite && (l.rating ?? 0) >= 4.94
      ),
    [sortedListings]
  );

  const getaways = useMemo(
    () => sortedListings.filter((l: any) => l.section === "getaways"),
    [sortedListings]
  );

  const popular = useMemo(
    () => sortedListings.filter((l: any) => l.section === "popular"),
    [sortedListings]
  );

  const world = useMemo(
    () => sortedListings.filter((l: any) => l.section === "world"),
    [sortedListings]
  );

  const suggested = useMemo(
    () => sortedListings.filter((l: any) => l.section === "suggested"),
    [sortedListings]
  );

  const hasSections =
    sortBy === "newest" &&
    !hasActiveFilters &&
    (recommended.length > 0 ||
      getaways.length > 0 ||
      popular.length > 0 ||
      world.length > 0 ||
      suggested.length > 0);

  return (
    <Container>
      <div className="pt-28 flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center flex-wrap gap-2">
            <p className="text-sm text-neutral-600 font-medium mr-2">
              {sortedListings.length}{" "}
              {sortedListings.length === 1 ? "stay" : "stays"} available
            </p>
            <input
              type="number"
              min={0}
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-24 text-xs border border-silver rounded-full px-3 py-1.5 bg-pearl outline-none focus:border-slate-muted focus:bg-powder/25 transition"
            />
            <input
              type="number"
              min={0}
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 text-xs border border-silver rounded-full px-3 py-1.5 bg-pearl outline-none focus:border-slate-muted focus:bg-powder/25 transition"
            />
            <button
              type="button"
              onClick={() => setOnlyFavourite((prev) => !prev)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border transition ${
                onlyFavourite
                  ? "bg-powder text-neutral-900 border-slate-muted"
                  : "bg-pearl text-neutral-700 border-silver hover:bg-powder/40"
              }`}
            >
              Guest favourite
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                  setOnlyFavourite(false);
                }}
                className="text-xs text-slate-muted font-semibold hover:text-neutral-900 hover:underline px-2"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-sm text-slate-muted">
              Sort by:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-sm border border-silver rounded-lg px-3 py-1.5 bg-pearl outline-none focus:border-slate-muted cursor-pointer"
            >
              <option value="newest">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {showMap ? (
          <ListingsMap listings={sortedListings} />
        ) : hasSections ? (
          <div className="flex flex-col gap-10">
            <ListingCarouselSection
              title="Recommended for you"
              items={recommended}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title="Weekend getaways near you"
              items={getaways}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title="Popular destinations"
              items={popular}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title="Explore stays around the world"
              items={world}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title="More stays you may like"
              items={suggested}
              currentUser={currentUser}
            />
            <section className="flex flex-col gap-4 pt-2 border-t border-silver">
              <h2 className="text-xl font-bold text-neutral-900">
                All destinations ({sortedListings.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 overflow-x-hidden">
                {sortedListings.map((list) => (
                  <ListingCard
                    key={list.id}
                    data={list}
                    currentUser={currentUser}
                  />
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 overflow-x-hidden">
            {sortedListings.map((list) => (
              <ListingCard
                key={list.id}
                data={list}
                currentUser={currentUser}
              />
            ))}
          </div>
        )}
      </div>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20">
        <button
          type="button"
          onClick={() => setShowMap((prev) => !prev)}
          className="flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white px-5 py-3 rounded-full shadow-lg transition font-semibold text-sm hover:scale-105"
        >
          {showMap ? (
            <>
              <span>Show list</span>
              <BsListUl size={16} />
            </>
          ) : (
            <>
              <span>Show map</span>
              <BsMap size={16} />
            </>
          )}
        </button>
      </div>
    </Container>
  );
}

export default HomeClient;
