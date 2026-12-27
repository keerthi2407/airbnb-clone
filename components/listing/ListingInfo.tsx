"use client";

import { useTranslations } from "next-intl";
import useCountries from "@/hook/useCountries";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import React from "react";
import { IconType } from "react-icons";
import { AiOutlineMessage } from "react-icons/ai";
import { SafeUser } from "@/types";
import Avatar from "../Avatar";
import ListingCategory from "./ListingCategory";
import Sleep from "../Sleep";
import Offers from "../Offers";

const Map = dynamic(() => import("../Map"), {
  ssr: false,
});

type Props = {
  listingId?: string;
  listingTitle?: string;
  user?: SafeUser;
  description: string;
  guestCount: number;
  roomCount: number;
  bathroomCount: number;
  category:
    | {
        icon: IconType;
        label: string;
        description: string;
      }
    | undefined;
  locationValue: string;
};

function ListingInfo({
  listingId,
  listingTitle,
  user,
  description,
  guestCount,
  roomCount,
  bathroomCount,
  category,
  locationValue,
}: Props) {
  const t = useTranslations("Listing");
  const tCat = useTranslations("Categories");
  const router = useRouter();
  const { getByValue } = useCountries();
  const coordinates = getByValue(locationValue)?.latlng;

  return (
    <div className="col-span-4 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        {user && (
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="text-xl font-semibold flex flex-row items-center gap-2">
              <div>{t("hostedBy", { name: user?.name || "" })}</div>
              <Avatar src={user?.image} userName={user?.name} />
            </div>
            <button
              type="button"
              onClick={() => {
                const params = new URLSearchParams();
                if (user?.id) params.set("hostId", user.id);
                params.set("hostName", user?.name || "Host");
                if (listingId) params.set("listingId", listingId);
                if (listingTitle) params.set("listingTitle", listingTitle);
                router.push(`/messages?${params.toString()}`);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-silver bg-pearl hover:bg-powder/40 transition text-sm font-semibold"
            >
              <AiOutlineMessage size={16} />
              <span>{t("messageHost")}</span>
            </button>
          </div>
        )}
        <div className="flex flex-row items-center gap-4 font-light text-neutral-500">
          <p>{t("guests", { count: guestCount })}</p>
          <p>{t("rooms", { count: roomCount })}</p>
          <p>{t("bathrooms", { count: bathroomCount })}</p>
        </div>
      </div>
      <hr />
      {category && (
        <ListingCategory
          icon={category.icon}
          label={tCat(`${category.label}.label`)}
          description={tCat(`${category.label}.description`)}
        />
      )}
      <hr />
      <div className="flex flex-col">
        <p className="text-4xl font-bold text-[#7B92C9]">
          air<span className="text-black">cover</span>
        </p>
        <p className="text-neutral-500 pt-3">{t("aircoverDesc")}</p>
        <p className="text-black font-bold underline pt-3 cursor-pointer">
          {t("learnMore")}
        </p>
      </div>
      <hr />
      <p className="text-lg font-light text-neutral-500">{description}</p>
      <hr />
      <Sleep />
      <hr />
      <Offers />
      <hr />
      <p className="text-xl font-semibold">{t("whereYoullBe")}</p>
      <Map center={coordinates} locationValue={locationValue} />
    </div>
  );
}

export default ListingInfo;
