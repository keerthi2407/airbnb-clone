"use client";

import { differenceInCalendarDays } from "date-fns";
import { useFormatter, useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import { Range } from "react-date-range";
import { AiOutlineCreditCard, AiOutlineBank } from "react-icons/ai";
import { MdQrCode2 } from "react-icons/md";
import Modal from "./Modal";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (paymentMethod: string) => void;
  isLoading: boolean;
  listingTitle: string;
  listingImage: string;
  pricePerNight: number;
  dateRange: Range;
};

const PAYMENT_METHODS = [
  { id: "UPI / QR", key: "upi" as const, icon: MdQrCode2 },
  { id: "Card", key: "card" as const, icon: AiOutlineCreditCard },
  { id: "Net Banking", key: "netBanking" as const, icon: AiOutlineBank },
];

function CheckoutModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
  listingTitle,
  listingImage,
  pricePerNight,
  dateRange,
}: Props) {
  const t = useTranslations("Reservation");
  const locale = useAppLocale();
  const format = useFormatter();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";
  const [paymentMethod, setPaymentMethod] = useState("UPI / QR");

  const { nights, baseTotal, serviceFee, gst, grandTotal } = useMemo(() => {
    const start = dateRange.startDate || new Date();
    const end = dateRange.endDate || new Date();
    const count = Math.max(1, differenceInCalendarDays(end, start));
    const base = count * pricePerNight;
    const fee = Math.round(base * 0.1);
    const tax = Math.round(base * 0.12);
    return {
      nights: count,
      baseTotal: base,
      serviceFee: fee,
      gst: tax,
      grandTotal: base + fee + tax,
    };
  }, [dateRange, pricePerNight]);

  const dateLabel =
    dateRange.startDate && dateRange.endDate
      ? `${format.dateTime(dateRange.startDate, {
          day: "2-digit",
          month: "short",
        })} – ${format.dateTime(dateRange.endDate, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}`
      : "";

  const bodyContent = (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 p-3 border border-silver rounded-xl bg-powder/25">
        <div className="relative h-16 w-20 rounded-lg overflow-hidden shrink-0">
          <Image
            src={listingImage}
            alt={listingTitle}
            fill
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{listingTitle}</p>
          <p className="text-xs text-neutral-500">{dateLabel}</p>
          <p className="text-xs text-neutral-500">
            {t("nights", { count: nights })}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 text-sm border-b pb-4">
        <div className="flex justify-between text-neutral-600">
          <span>
            ₹{pricePerNight.toLocaleString(numLocale)} ×{" "}
            {t("nights", { count: nights })}
          </span>
          <span>₹{baseTotal.toLocaleString(numLocale)}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>{t("serviceFee")}</span>
          <span>₹{serviceFee.toLocaleString(numLocale)}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>{t("taxesGst")}</span>
          <span>₹{gst.toLocaleString(numLocale)}</span>
        </div>
        <div className="flex justify-between font-bold text-base pt-2 border-t">
          <span>{t("totalInr")}</span>
          <span>₹{grandTotal.toLocaleString(numLocale)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-semibold text-sm">{t("payWith")}</p>
        {PAYMENT_METHODS.map((method) => (
          <button
            key={method.id}
            type="button"
            onClick={() => setPaymentMethod(method.id)}
            className={`flex items-center gap-3 p-3 rounded-xl border text-left text-sm transition ${
              paymentMethod === method.id
                ? "border-slate-muted bg-powder/50 font-semibold"
                : "border-silver bg-pearl hover:bg-powder/25"
            }`}
          >
            <method.icon size={20} className="text-[#7B92C9] shrink-0" />
            <span>{t(method.key)}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={() => onConfirm(paymentMethod)}
      actionLabel={
        isLoading
          ? t("processing")
          : t("confirmPayBtn", {
              amount: `₹${grandTotal.toLocaleString(numLocale)}`,
            })
      }
      disabled={isLoading}
      title={t("confirmAndPay")}
      body={bodyContent}
    />
  );
}

export default CheckoutModal;
