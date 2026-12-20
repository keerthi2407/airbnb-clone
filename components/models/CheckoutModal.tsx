"use client";

import { differenceInCalendarDays, format } from "date-fns";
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
  { id: "UPI / QR", label: "UPI / QR (GPay, PhonePe, Paytm)", icon: MdQrCode2 },
  { id: "Card", label: "Credit or Debit Card", icon: AiOutlineCreditCard },
  { id: "Net Banking", label: "Net Banking", icon: AiOutlineBank },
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
      ? `${format(dateRange.startDate, "dd MMM")} – ${format(
          dateRange.endDate,
          "dd MMM yyyy"
        )}`
      : "Selected dates";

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
            {nights} {nights === 1 ? "night" : "nights"}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 text-sm border-b pb-4">
        <div className="flex justify-between text-neutral-600">
          <span>
            ₹{pricePerNight.toLocaleString("en-IN")} × {nights}{" "}
            {nights === 1 ? "night" : "nights"}
          </span>
          <span>₹{baseTotal.toLocaleString("en-IN")}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>Euphoria service fee (10%)</span>
          <span>₹{serviceFee.toLocaleString("en-IN")}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>Taxes & GST (12%)</span>
          <span>₹{gst.toLocaleString("en-IN")}</span>
        </div>
        <div className="flex justify-between font-bold text-base pt-2 border-t">
          <span>Total (INR)</span>
          <span>₹{grandTotal.toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-semibold text-sm">Pay with</p>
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
            <method.icon size={20} className="text-rose-500 shrink-0" />
            <span>{method.label}</span>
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
          ? "Processing..."
          : `Confirm & Pay ₹${grandTotal.toLocaleString("en-IN")}`
      }
      disabled={isLoading}
      title="Confirm and pay"
      body={bodyContent}
    />
  );
}

export default CheckoutModal;
