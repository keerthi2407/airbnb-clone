"use client";

import { SafeUser, safeListing } from "@/types";
import { useTranslations } from "next-intl";
import React, { useMemo, useRef, useState } from "react";
import { AiOutlineLeft, AiOutlineRight } from "react-icons/ai";
import Container from "./Container";
import ListingCard from "./listing/ListingCard";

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
    <section
      className="flex flex-col gap-6"
      style={
        {
          contentVisibility: "auto",
          containIntrinsicSize: "380px",
        } as React.CSSProperties
      }
    >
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
            className="h-8 w-8 rounded-full border border-silver flex items-center justify-center hover:bg-powder/40 hover:shadow-euphoria transition-all duration-300 bg-pearl"
          >
            <AiOutlineLeft size={14} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(500)}
            aria-label="Scroll right"
            className="h-8 w-8 rounded-full border border-silver flex items-center justify-center hover:bg-powder/40 hover:shadow-euphoria transition-all duration-300 bg-pearl"
          >
            <AiOutlineRight size={14} />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex gap-7 overflow-x-auto pb-4 scrollbar-none"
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
  const t = useTranslations("Home");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyFavourite, setOnlyFavourite] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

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

  const communityListings = useMemo(
    () => sortedListings.filter((l: any) => !String(l.id).startsWith("demo-")),
    [sortedListings]
  );

  const recommended = useMemo(
    () =>
      sortedListings
        .filter((l: any) => l.isGuestFavourite && (l.rating ?? 0) >= 4.94)
        .slice(0, 8),
    [sortedListings]
  );

  const indiaHolidays = useMemo(
    () =>
      sortedListings.filter((l: any) => l.section === "india").slice(0, 8),
    [sortedListings]
  );

  const pilgrimageStays = useMemo(
    () =>
      sortedListings
        .filter((l: any) => l.section === "pilgrimage")
        .slice(0, 8),
    [sortedListings]
  );

  const getaways = useMemo(
    () =>
      sortedListings.filter((l: any) => l.section === "getaways").slice(0, 8),
    [sortedListings]
  );

  const popular = useMemo(
    () =>
      sortedListings.filter((l: any) => l.section === "popular").slice(0, 8),
    [sortedListings]
  );

  const world = useMemo(
    () => sortedListings.filter((l: any) => l.section === "world").slice(0, 8),
    [sortedListings]
  );

  const suggested = useMemo(
    () =>
      sortedListings.filter((l: any) => l.section === "suggested").slice(0, 8),
    [sortedListings]
  );

  const hasSections =
    sortBy === "newest" &&
    !hasActiveFilters &&
    (communityListings.length > 0 ||
      recommended.length > 0 ||
      indiaHolidays.length > 0 ||
      pilgrimageStays.length > 0 ||
      getaways.length > 0 ||
      popular.length > 0 ||
      world.length > 0 ||
      suggested.length > 0);

  const visibleGridListings = useMemo(
    () => sortedListings.slice(0, visibleCount),
    [sortedListings, visibleCount]
  );

  return (
    <Container>
      <div className="pt-4 flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-5">
          <div className="flex items-center flex-wrap gap-4">
            <p className="text-sm text-neutral-600 font-medium mr-2">
              {t("stayCount", { count: sortedListings.length })}
            </p>
            <input
              type="number"
              min={0}
              placeholder={t("minPrice")}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-24 text-xs border border-silver rounded-full px-3 py-1.5 bg-pearl outline-none hover:shadow-euphoria focus:border-slate-muted focus:bg-powder/25 transition-all duration-300"
            />
            <input
              type="number"
              min={0}
              placeholder={t("maxPrice")}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 text-xs border border-silver rounded-full px-3 py-1.5 bg-pearl outline-none hover:shadow-euphoria focus:border-slate-muted focus:bg-powder/25 transition-all duration-300"
            />
            <button
              type="button"
              onClick={() => setOnlyFavourite((prev) => !prev)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border hover:shadow-euphoria transition-all duration-300 ${
                onlyFavourite
                  ? "bg-powder text-neutral-900 border-slate-muted"
                  : "bg-pearl text-neutral-700 border-silver hover:bg-powder/40"
              }`}
            >
              {t("guestFavourite")}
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
                {t("clear")}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-sm text-slate-muted">
              {t("sortBy")}
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-sm border border-silver rounded-lg px-3 py-1.5 bg-pearl outline-none focus:border-slate-muted cursor-pointer"
            >
              <option value="newest">{t("featured")}</option>
              <option value="price_asc">{t("priceLowToHigh")}</option>
              <option value="price_desc">{t("priceHighToLow")}</option>
            </select>
          </div>
        </div>

        {hasSections ? (
          <div className="flex flex-col gap-16">
            <ListingCarouselSection
              title={t("recentlyHosted")}
              items={communityListings}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title={t("recommendedForYou")}
              items={recommended}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title={t("relaxingIndia")}
              items={indiaHolidays}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title={t("pilgrimageIndia")}
              items={pilgrimageStays}
              currentUser={currentUser}
            />
            <ListingCarouselSection
              title={t("exploreWorld")}
              items={world}
              currentUser={currentUser}
            />
            <section className="flex flex-col gap-6 pt-6 border-t border-silver">
              <h2 className="text-xl font-bold text-neutral-900">
                {t("allDestinations", { count: sortedListings.length })}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-8 overflow-x-hidden">
                {visibleGridListings.map((list) => (
                  <ListingCard
                    key={list.id}
                    data={list}
                    currentUser={currentUser}
                  />
                ))}
              </div>
              {visibleCount < sortedListings.length && (
                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 24)}
                    className="px-6 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold transition shadow-sm"
                  >
                    {t("showMoreDestinations", {
                      count: sortedListings.length - visibleCount,
                    })}
                  </button>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-8 overflow-x-hidden">
              {visibleGridListings.map((list) => (
                <ListingCard
                  key={list.id}
                  data={list}
                  currentUser={currentUser}
                />
              ))}
            </div>
            {visibleCount < sortedListings.length && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 24)}
                  className="px-6 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold transition shadow-sm"
                >
                  {t("showMore", {
                    count: sortedListings.length - visibleCount,
                  })}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Container>
  );
}

export default HomeClient;
