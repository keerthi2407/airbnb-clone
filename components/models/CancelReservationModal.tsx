"use client";

import { useAppLocale } from "@/components/IntlProvider";
import { SafeReservation } from "@/types";
import axios from "axios";
import { useFormatter, useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { FiRefreshCw, FiShield } from "react-icons/fi";
import { toast } from "react-toastify";
import Heading from "../Heading";
import Modal from "./Modal";

type Props = {
  reservation: SafeReservation | null;
  onClose: () => void;
  onCancelled: () => void;
};

export default function CancelReservationModal({
  reservation,
  onClose,
  onCancelled,
}: Props) {
  const t = useTranslations("CancelModal");
  const locale = useAppLocale();
  const format = useFormatter();
  const numLocale = locale === "hi" ? "hi-IN" : "en-IN";

  const [svgDataUrl, setSvgDataUrl] = useState<string>("");
  const [challengeToken, setChallengeToken] = useState<string>("");
  const [captchaInput, setCaptchaInput] = useState<string>("");
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadChallenge = useCallback(async () => {
    setIsLoadingChallenge(true);
    setErrorMsg(null);
    setCaptchaInput("");
    try {
      const res = await axios.get<{
        svgDataUrl: string;
        challengeToken: string;
      }>("/api/reservations/cancel-challenge");
      setSvgDataUrl(res.data.svgDataUrl);
      setChallengeToken(res.data.challengeToken);
    } catch {
      setErrorMsg(t("cancelFailed"));
    } finally {
      setIsLoadingChallenge(false);
    }
  }, [t]);

  useEffect(() => {
    if (reservation) {
      loadChallenge();
    }
  }, [reservation, loadChallenge]);

  if (!reservation) {
    return null;
  }

  const totalPrice = Math.max(0, Number(reservation.totalPrice) || 0);
  const cancellationFee = Math.round(totalPrice * 0.1);
  const refundAmount = Math.max(0, totalPrice - cancellationFee);

  const dateLabel = `${format.dateTime(new Date(reservation.startDate), {
    dateStyle: "medium",
  })} – ${format.dateTime(new Date(reservation.endDate), {
    dateStyle: "medium",
  })}`;

  const handleConfirmCancel = async () => {
    if (captchaInput.trim().length < 6) {
      setErrorMsg(t("captchaRequired"));
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await axios.delete<{
        deleted: boolean;
        cancellationFee: number;
        refundAmount: number;
      }>(`/api/reservations/${reservation.id}`, {
        data: {
          challengeToken,
          captchaInput: captchaInput.trim(),
        },
      });

      const feeStr = `₹${(
        res.data?.cancellationFee ?? cancellationFee
      ).toLocaleString(numLocale)}`;
      const refundStr = `₹${(
        res.data?.refundAmount ?? refundAmount
      ).toLocaleString(numLocale)}`;

      toast.info(
        t("cancelledWithRefund", { fee: feeStr, refund: refundStr })
      );
      onCancelled();
      onClose();
    } catch (error: any) {
      const serverMsg = error?.response?.data?.error || t("cancelFailed");
      setErrorMsg(serverMsg);
      // Refresh CAPTCHA after a failed attempt so expired/used tokens aren't retried
      loadChallenge();
    } finally {
      setIsSubmitting(false);
    }
  };

  const bodyContent = (
    <div className="flex flex-col gap-5">
      <Heading title={t("heading")} subtitle={t("subheading")} />

      <div className="rounded-xl border border-silver bg-powder/25 p-3.5 text-sm">
        <p className="font-semibold text-neutral-900 truncate">
          {reservation.listing?.title}
        </p>
        <p className="text-xs text-neutral-500 mt-0.5">{dateLabel}</p>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-silver bg-pearl p-4 text-sm">
        <div className="flex justify-between text-neutral-600">
          <span>{t("totalPaid")}</span>
          <span>₹{totalPrice.toLocaleString(numLocale)}</span>
        </div>
        <div className="flex justify-between text-rose-600 font-medium">
          <span>{t("cancellationCharge")}</span>
          <span>- ₹{cancellationFee.toLocaleString(numLocale)}</span>
        </div>
        <div className="flex justify-between font-bold text-base text-emerald-700 pt-2 border-t border-silver">
          <span>{t("refundAmount")}</span>
          <span>₹{refundAmount.toLocaleString(numLocale)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-silver bg-lilac/20 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
          <FiShield className="text-neutral-800" size={16} />
          <span>{t("captchaTitle")}</span>
        </div>
        <p className="text-xs text-neutral-600">{t("captchaDesc")}</p>

        <div className="flex items-center gap-3">
          {svgDataUrl ? (
            <img
              src={svgDataUrl}
              alt="CAPTCHA verification"
              className="h-14 w-[180px] rounded-lg border border-silver bg-pearl object-contain select-none"
            />
          ) : (
            <div className="h-14 w-[180px] rounded-lg border border-silver bg-powder/30 animate-pulse" />
          )}
          <button
            type="button"
            onClick={loadChallenge}
            disabled={isLoadingChallenge || isSubmitting}
            aria-label={t("refreshCaptcha")}
            title={t("refreshCaptcha")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-silver bg-pearl px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-powder/40 transition disabled:opacity-50"
          >
            <FiRefreshCw
              size={14}
              className={isLoadingChallenge ? "animate-spin" : ""}
            />
            <span>{t("refreshCaptcha")}</span>
          </button>
        </div>

        <input
          type="text"
          maxLength={6}
          value={captchaInput}
          onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
          disabled={isSubmitting}
          placeholder={t("captchaPlaceholder")}
          autoComplete="off"
          className="w-full rounded-lg border border-silver bg-pearl px-3.5 py-2.5 text-sm font-mono tracking-widest uppercase outline-none focus:border-neutral-900"
        />

        {errorMsg && (
          <p role="alert" className="text-xs font-semibold text-rose-600">
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={Boolean(reservation)}
      onClose={onClose}
      onSubmit={handleConfirmCancel}
      actionLabel={isSubmitting ? t("cancelling") : t("confirmCancel")}
      disabled={isSubmitting || isLoadingChallenge}
      title={t("title")}
      body={bodyContent}
    />
  );
}
