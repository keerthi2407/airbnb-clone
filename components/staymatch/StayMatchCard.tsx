"use client";

import { useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import useCountries from "@/hook/useCountries";
import { SafeUser, StayMatchResult } from "@/types";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";
import { AiFillStar } from "react-icons/ai";
import { BsStars } from "react-icons/bs";
import { MdPeopleOutline } from "react-icons/md";
import HeartButton from "../HeartButton";

type Props = {
  data: StayMatchResult;
  currentUser?: SafeUser | null;
  onSelect?: () => void;
};

function StayMatchCard({ data, currentUser, onSelect }: Props) {
  const t = useTranslations("Findora");
  const tHome = useTranslations("Home");
  const tListing = useTranslations("Listing");
  const locale = useAppLocale();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const router = useRouter();
  const { getByValue } = useCountries();
  const country = getByValue(data.locationValue);

  const locationLabel = data.city
    ? `${data.city}, ${country?.label || data.locationValue}`
    : `${country?.region ? `${country.region}, ` : ""}${
        country?.label || data.locationValue
      }`;

  const amenities = Array.isArray(data.amenities) ? data.amenities : [];
  const visibleAmenities = amenities.slice(0, 3);
  const extraAmenitiesCount = Math.max(0, amenities.length - 3);

  return (
    <div
      onClick={() => {
        onSelect?.();
        router.push(`/listings/${data.id}`);
      }}
      className="col-span-1 cursor-pointer group flex flex-col justify-between rounded-2xl border border-silver bg-pearl p-3 shadow-sm hover:shadow-euphoria-lg transition-all duration-300"
    >
      <div className="flex flex-col gap-2.5 w-full">
        <div className="aspect-square w-full relative overflow-hidden rounded-xl bg-powder/30">
          <Image
            fill
            className="object-cover h-full w-full group-hover:scale-105 transition duration-300"
            src={data.imageSrc}
            alt={data.title}
          />
          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-powder/95 border border-silver px-3 py-1 text-xs font-bold text-neutral-900 shadow-sm">
            <BsStars size={13} />
            <span>{t("matchBadge", { score: data.matchScore })}</span>
          </div>
          <div className="absolute top-3 right-3">
            <HeartButton listingId={data.id} currentUser={currentUser} />
          </div>
        </div>

        <div className="flex items-start justify-between gap-2 pt-1">
          <div className="font-semibold text-base text-neutral-900 line-clamp-1">
            {data.title}
          </div>
          {data.rating !== null && data.rating !== undefined && (
            <div className="flex items-center gap-1 text-sm font-medium text-neutral-800 shrink-0">
              <AiFillStar className="text-slate-muted" size={15} />
              <span>{Number(data.rating).toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="text-sm text-neutral-500 line-clamp-1">
          {locationLabel}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
          <span className="inline-flex items-center gap-1">
            <MdPeopleOutline size={15} />
            {tListing("guests", { count: data.guestCount })}
          </span>
          {data.propertyType && (
            <span className="rounded-full bg-powder/60 px-2.5 py-0.5 font-medium text-neutral-800">
              {data.propertyType}
            </span>
          )}
        </div>

        {visibleAmenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visibleAmenities.map((amenity) => (
              <span
                key={amenity}
                className="rounded-md border border-silver bg-powder/30 px-2 py-0.5 text-[11px] text-neutral-700"
              >
                {amenity}
              </span>
            ))}
            {extraAmenitiesCount > 0 && (
              <span className="rounded-md border border-silver bg-lilac/40 px-2 py-0.5 text-[11px] text-slate-muted">
                +{extraAmenitiesCount} more
              </span>
            )}
          </div>
        )}

        {data.explanation && (
          <p className="mt-1 rounded-xl bg-lilac/40 border border-silver p-2.5 text-xs leading-relaxed text-neutral-700">
            {data.explanation}
          </p>
        )}
      </div>

      <div className="mt-3 pt-2 border-t border-silver flex items-baseline gap-1">
        <span className="font-semibold text-neutral-900">
          ₹{data.price.toLocaleString(numLocale)}
        </span>
        <span className="text-xs font-light text-neutral-500">
          / {tHome("night")}
        </span>
      </div>
    </div>
  );
}

export default StayMatchCard;
