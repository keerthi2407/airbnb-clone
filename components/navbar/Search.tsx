"use client";

import { useTranslations } from "next-intl";
import useCountries from "@/hook/useCountries";
import useSearchModal from "@/hook/useSearchModal";
import { differenceInDays } from "date-fns";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { BiSearch } from "react-icons/bi";

type Props = {};

function Search({}: Props) {
  const t = useTranslations("Search");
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

    return t("searchDestinations");
  }, [getByValue, locationValue, t]);

  const durationLabel = useMemo(() => {
    if (startDate && endDate) {
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      let diff = differenceInDays(end, start);

      if (diff === 0) {
        diff = 1;
      }

      return t("days", { count: diff });
    }

    return t("addDates");
  }, [startDate, endDate, t]);

  const guessLabel = useMemo(() => {
    if (guestCount) {
      return t("guests", { count: Number(guestCount) });
    }

    return t("addGuests");
  }, [guestCount, t]);

  return (
    <div
      onClick={searchModel.onOpen}
      className="border border-silver w-full md:w-auto py-1.5 rounded-full shadow-sm hover:shadow-euphoria transition-all duration-300 cursor-pointer bg-powder/40 hover:bg-powder/60 shrink-0"
    >
      <div className="flex flex-row items-center justify-between">
        <div className="px-5 flex flex-col">
          <span className="text-[11px] font-bold text-neutral-900">
            {t("where")}
          </span>
          <span className="text-xs text-slate-muted truncate max-w-[130px] whitespace-nowrap">
            {locationLabel}
          </span>
        </div>
        <div className="hidden sm:flex flex-col px-5 border-x border-silver whitespace-nowrap">
          <span className="text-[11px] font-bold text-neutral-900">
            {t("when")}
          </span>
          <span className="text-xs text-slate-muted whitespace-nowrap">{durationLabel}</span>
        </div>
        <div className="pl-5 pr-2 flex flex-row items-center gap-3 whitespace-nowrap">
          <div className="hidden sm:flex flex-col">
            <span className="text-[11px] font-bold text-neutral-900">
              {t("who")}
            </span>
            <span className="text-xs text-slate-muted whitespace-nowrap">{guessLabel}</span>
          </div>
          <div className="p-2 bg-neutral-900 rounded-full text-pearl shrink-0">
            <BiSearch size={16} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Search;
