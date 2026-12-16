"use client";

import useCountries from "@/hook/useCountries";
import useSearchModal from "@/hook/useSearchModal";
import { differenceInDays } from "date-fns";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { BiSearch } from "react-icons/bi";

type Props = {};

function Search({}: Props) {
  const searchModel = useSearchModal();
  const params = useSearchParams();
  const { getByValue } = useCountries();

  const locationValue = params?.get("locationValue");
  const startDate = params?.get("startDate");
  const endDate = params?.get("endDate");
  const guestCount = params?.get("guestCount");

  const locationLabel = useMemo(() => {
    if (locationValue) {
      return getByValue(locationValue as string)?.label;
    }

    return "Search destinations";
  }, [getByValue, locationValue]);

  const durationLabel = useMemo(() => {
    if (startDate && endDate) {
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      let diff = differenceInDays(end, start);

      if (diff === 0) {
        diff = 1;
      }

      return `${diff} Days`;
    }

    return "Add dates";
  }, [startDate, endDate]);

  const guessLabel = useMemo(() => {
    if (guestCount) {
      return `${guestCount} Guests`;
    }

    return "Add guests";
  }, [guestCount]);

  return (
    <div
      onClick={searchModel.onOpen}
      className="border-[1px] w-full md:w-auto py-1.5 rounded-full shadow-sm hover:shadow-md transition cursor-pointer bg-white"
    >
      <div className="flex flex-row items-center justify-between">
        <div className="px-6 flex flex-col">
          <span className="text-[11px] font-bold text-neutral-900">Where</span>
          <span className="text-xs text-neutral-500 truncate max-w-[140px]">
            {locationLabel}
          </span>
        </div>
        <div className="hidden sm:flex flex-col px-6 border-x-[1px] flex-1">
          <span className="text-[11px] font-bold text-neutral-900">When</span>
          <span className="text-xs text-neutral-500">{durationLabel}</span>
        </div>
        <div className="pl-6 pr-2 flex flex-row items-center gap-4">
          <div className="hidden sm:flex flex-col">
            <span className="text-[11px] font-bold text-neutral-900">Who</span>
            <span className="text-xs text-neutral-500">{guessLabel}</span>
          </div>
          <div className="p-2.5 bg-rose-500 rounded-full text-white">
            <BiSearch size={18} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Search;
