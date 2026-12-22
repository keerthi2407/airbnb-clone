"use client";

import useLoginModel from "@/hook/useLoginModal";
import { SafeReview, SafeUser } from "@/types";
import axios from "axios";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { toast } from "react-toastify";
import Avatar from "../Avatar";
import Button from "../Button";

type Props = {
  listingId: string;
  reviews: SafeReview[];
  currentUser?: SafeUser | null;
};

function ListingReviews({ listingId, reviews, currentUser }: Props) {
  const t = useTranslations("Reviews");
  const format = useFormatter();
  const router = useRouter();
  const loginModal = useLoginModel();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      return loginModal.onOpen();
    }
    if (!comment.trim()) {
      toast.error(t("writeCommentError"));
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post("/api/reviews", {
        listingId,
        rating,
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      toast.success(t("reviewSubmitted"));
      router.refresh();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || t("reviewFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await axios.delete(`/api/reviews?reviewId=${reviewId}`);
      toast.info(t("reviewDeleted"));
      router.refresh();
    } catch {
      toast.error(t("deleteFailed"));
    }
  };

  return (
    <div className="mt-8 border-t pt-8 flex flex-col gap-6">
      <div className="flex items-center gap-2 text-2xl font-semibold">
        <AiFillStar className="text-[#7B92C9]" size={24} />
        {averageRating ? (
          <span>
            {t("reviewSummary", { avg: averageRating, count: reviews.length })}
          </span>
        ) : (
          <span>{t("noReviewsYet")}</span>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-silver rounded-xl p-4 flex flex-col gap-4 bg-powder/25"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="font-semibold text-sm">{t("leaveReview")}</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-0.5 transition hover:scale-110"
                aria-label={`Rate ${star} stars`}
              >
                {star <= rating ? (
                  <AiFillStar className="text-[#7B92C9]" size={22} />
                ) : (
                  <AiOutlineStar className="text-neutral-400" size={22} />
                )}
              </button>
            ))}
          </div>
        </div>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={isSubmitting}
          placeholder={
            currentUser
              ? t("placeholderSignedIn")
              : t("placeholderSignedOut")
          }
          className="w-full rounded-lg border border-silver bg-pearl p-3 text-sm outline-none focus:border-slate-muted transition"
        />
        <div className="w-40">
          <Button
            label={isSubmitting ? t("submitting") : t("postReview")}
            disabled={isSubmitting}
            small
            onClick={() => {}}
          />
        </div>
      </form>

      {reviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="border border-silver rounded-xl p-4 flex flex-col gap-3 bg-pearl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar src={review.user.image} userName={review.user.name} />
                  <div>
                    <p className="font-semibold text-sm">
                      {review.user.name || t("guest")}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {format.dateTime(new Date(review.createdAt), {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold">
                  <AiFillStar className="text-[#7B92C9]" size={16} />
                  <span>{review.rating}</span>
                </div>
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed">
                {review.comment}
              </p>
              {currentUser?.id === review.userId && (
                <button
                  type="button"
                  onClick={() => handleDelete(review.id)}
                  className="self-start text-xs text-[#7B92C9] hover:underline"
                >
                  {t("deleteReview")}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ListingReviews;
