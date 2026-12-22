"use client";

import { useTranslations } from "next-intl";
import useCountries from "@/hook/useCountries";
import { SafeUser } from "@/types";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { BsGrid3X3Gap } from "react-icons/bs";
import { FiShare } from "react-icons/fi";
import { toast } from "react-toastify";
import Heading from "../Heading";
import HeartButton from "../HeartButton";

type Props = {
  title: string;
  locationValue: string;
  imageSrc: string;
  images?: string[];
  imageGallery?: string[];
  id: string;
  currentUser?: SafeUser | null;
};

function ListingHead({
  title,
  locationValue,
  imageSrc,
  images,
  imageGallery,
  id,
  currentUser,
}: Props) {
  const t = useTranslations("Listing");
  const { getByValue } = useCountries();
  const location = getByValue(locationValue);
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  const gallery =
    images && images.length > 0
      ? images
      : imageGallery && imageGallery.length > 0
      ? [imageSrc, ...imageGallery]
      : [imageSrc];
  const hasCollage = gallery.length >= 3;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("linkCopied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <Heading
          title={title}
          subtitle={`${location?.region}, ${location?.label}`}
        />
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-silver bg-pearl hover:bg-powder/40 transition text-sm font-medium shrink-0"
        >
          <FiShare size={16} />
          <span>{t("share")}</span>
        </button>
      </div>

      {hasCollage ? (
        <div className="relative w-full h-[55vh] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2">
          <div
            onClick={() => setShowAllPhotos(true)}
            className="md:col-span-2 md:row-span-2 relative cursor-pointer group"
          >
            <Image
              src={gallery[0]}
              alt={title}
              fill
              className="object-cover group-hover:brightness-90 transition"
            />
          </div>
          {gallery.slice(1, 5).map((img, idx) => (
            <div
              key={idx}
              onClick={() => setShowAllPhotos(true)}
              className="hidden md:block relative cursor-pointer group"
            >
              <Image
                src={img}
                alt={`${title} ${idx + 2}`}
                fill
                className="object-cover group-hover:brightness-90 transition"
              />
            </div>
          ))}
          <div className="absolute top-4 right-4 z-10">
            <HeartButton listingId={id} currentUser={currentUser} />
          </div>
          <button
            type="button"
            onClick={() => setShowAllPhotos(true)}
            className="absolute bottom-4 right-4 bg-pearl/95 hover:bg-powder/70 text-neutral-900 px-3.5 py-2 rounded-lg border border-silver shadow-sm text-xs font-semibold flex items-center gap-2 transition"
          >
            <BsGrid3X3Gap size={14} />
            <span>{t("showAllPhotos", { count: gallery.length })}</span>
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full h-[60vh] overflow-hidden rounded-2xl relative"
        >
          <Image
            src={gallery[0]}
            alt={title}
            fill
            className="object-cover w-full"
          />
          <div className="absolute top-5 right-5">
            <HeartButton listingId={id} currentUser={currentUser} />
          </div>
        </motion.div>
      )}

      {showAllPhotos && (
        <div className="fixed inset-0 z-50 bg-black/95 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto flex flex-col gap-6">
            <div className="flex items-center justify-between text-white sticky top-0 py-2">
              <h3 className="font-semibold text-lg">
                {title} — {t("photos")}
              </h3>
              <button
                type="button"
                onClick={() => setShowAllPhotos(false)}
                className="flex items-center gap-1.5 bg-white text-black px-3 py-1.5 rounded-lg text-sm font-semibold"
              >
                <AiOutlineClose size={16} />
                <span>{t("close")}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gallery.map((img, idx) => (
                <div
                  key={idx}
                  className="relative w-full h-72 md:h-80 rounded-xl overflow-hidden"
                >
                  <Image
                    src={img}
                    alt={`${title} photo ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ListingHead;
