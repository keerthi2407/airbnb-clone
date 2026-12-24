"use client";

import useCountries from "@/hook/useCountries";
import { SafeReservation, SafeUser, safeListing } from "@/types";
import { useFormatter, useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useCallback, useMemo, useState } from "react";
import { AiFillStar, AiOutlineLeft, AiOutlineRight } from "react-icons/ai";
import Button from "../Button";
import HeartButton from "../HeartButton";

type Props = {
  data: safeListing;
  reservation?: SafeReservation;
  onAction?: (id: string) => void;
  disabled?: boolean;
  actionLabel?: string;
  actionId?: string;
  currentUser?: SafeUser | null;
};

function ListingCard({
  data,
  reservation,
  onAction,
  disabled,
  actionLabel,
  actionId = "",
  currentUser,
}: Props) {
  const t = useTranslations("Home");
  const locale = useAppLocale();
  const format = useFormatter();
  const router = useRouter();
  const { getByValue } = useCountries();

  const location = getByValue(data.locationValue);

  const handleCancel = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();

      if (disabled) return;

      onAction?.(actionId);
    },
    [onAction, actionId, disabled]
  );

  const price = useMemo(() => {
    if (reservation) {
      return reservation.totalPrice;
    }

    return data.price;
  }, [reservation, data.price]);

  const reservationDate = useMemo(() => {
    if (!reservation) {
      return null;
    }

    const start = new Date(reservation.startDate);
    const end = new Date(reservation.endDate);

    return `${format.dateTime(start, { dateStyle: "medium" })} - ${format.dateTime(end, { dateStyle: "medium" })}`;
  }, [reservation, format]);

  const rating = (data as any).rating as number | undefined;
  const isGuestFavourite = Boolean((data as any).isGuestFavourite);
  const gallery = useMemo(() => {
    const imgs = (data as any).images as string[] | undefined;
    if (imgs && imgs.length > 0) return imgs;
    return [data.imageSrc];
  }, [data]);
  const [imgIndex, setImgIndex] = useState(0);

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      onClick={() => router.push(`/listings/${data.id}`)}
      className="col-span-1 cursor-pointer group"
    >
      <div className="flex flex-col gap-1.5 w-full rounded-2xl p-1.5 -m-1.5 transition-all duration-300 group-hover:shadow-euphoria-lg group-hover:bg-pearl/70">
        <div className="aspect-square w-full relative overflow-hidden rounded-2xl bg-powder/30 border border-silver/60">
          <Image
            fill
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 250px"
            className="object-cover h-full w-full group-hover:scale-105 transition duration-300"
            src={gallery[imgIndex] || data.imageSrc}
            alt={data.title}
          />
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Previous image"
                className="opacity-0 group-hover:opacity-100 transition absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-pearl/95 hover:bg-pearl shadow flex items-center justify-center text-neutral-800"
              >
                <AiOutlineLeft size={12} />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next image"
                className="opacity-0 group-hover:opacity-100 transition absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-pearl/95 hover:bg-pearl shadow flex items-center justify-center text-neutral-800"
              >
                <AiOutlineRight size={12} />
              </button>
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1">
                {gallery.slice(0, 5).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 w-1.5 rounded-full transition ${
                      idx === imgIndex ? "bg-pearl" : "bg-pearl/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
          {isGuestFavourite && (
            <div className="absolute top-3 left-3 bg-pearl/95 backdrop-blur-sm border border-silver/70 text-neutral-900 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
              {t("guestFavourite")}
            </div>
          )}
          <div className="absolute top-3 right-3">
            <HeartButton listingId={data.id} currentUser={currentUser} />
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="font-semibold text-[15px] text-neutral-900 truncate">
            {data.title}
          </div>
          {rating && (
            <div className="flex items-center gap-1 text-xs font-medium text-neutral-800 shrink-0">
              <AiFillStar size={13} />
              <span>{rating.toFixed(2)}</span>
            </div>
          )}
        </div>
        <div className="text-sm text-neutral-500 truncate">
          {reservationDate ||
            `${location?.region ? `${location.region}, ` : ""}${
              location?.label || data.category
            }`}
        </div>
        <div className="flex flex-row items-center gap-1 text-sm">
          <span className="font-semibold text-neutral-900">
            ₹{price.toLocaleString(locale === "hi" ? "hi-IN" : "en-IN")}
          </span>
          {!reservation && (
            <span className="font-normal text-neutral-500">{t("night")}</span>
          )}
        </div>
        {onAction && actionLabel && (
          <Button
            disabled={disabled}
            small
            label={actionLabel}
            onClick={handleCancel}
          />
        )}
      </div>
    </div>
  );
}

export default React.memo(ListingCard);
