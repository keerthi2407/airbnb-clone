"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import { differenceInCalendarDays } from "date-fns";
import { Range } from "react-date-range";
import Calendar from "../inputs/Calendar";
import Button from "../Button";

type Props = {
  price: number;
  dateRange: Range;
  totalPrice: number;
  onChangeDate: (value: Range) => void;
  onSubmit: () => void;
  disabled?: boolean;
  disabledDates: Date[];
};

function ListingReservation({
  price,
  dateRange,
  totalPrice,
  onChangeDate,
  onSubmit,
  disabled,
  disabledDates,
}: Props) {
  const t = useTranslations("Reservation");
  const locale = useAppLocale();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const nightCount =
    dateRange.startDate && dateRange.endDate
      ? Math.max(
          1,
          differenceInCalendarDays(dateRange.endDate, dateRange.startDate)
        )
      : 1;

  return (
    <div className="bg-pearl rounded-xl border border-silver overflow-hidden shadow-sm">
      <div className="flex flex-row items-center gap-1 p-4">
        <div className="flex items-baseline gap-1 text-2xl font-semibold">
          <span>₹ {price.toLocaleString(numLocale)}</span>
          <span className="text-base font-light text-neutral-600">
            {t("night")}
          </span>
        </div>
      </div>
      <hr />
      <Calendar
        value={dateRange}
        disabledDates={disabledDates}
        onChange={(value) => onChangeDate(value.selection)}
      />
      <hr />
      <div className="p-4">
        <Button disabled={disabled} label={t("reserve")} onClick={onSubmit} />
      </div>
      <hr />
      <div className="px-4 pt-3 flex flex-row items-center justify-between text-sm text-neutral-600">
        <span>
          ₹{price.toLocaleString(numLocale)} × {t("nights", { count: nightCount })}
        </span>
        <span>₹{(price * nightCount).toLocaleString(numLocale)}</span>
      </div>
      <div className="p-4 flex flex-row items-center justify-between font-semibold text-lg">
        <p>{t("total")}</p>
        <p>₹ {totalPrice.toLocaleString(numLocale)}</p>
      </div>
    </div>
  );
}

export default ListingReservation;
