"use client";

import useCountries from "@/hook/useCountries";
import { SafeUser } from "@/types";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { FiShare } from "react-icons/fi";
import { AiOutlineClose } from "react-icons/ai";
import { toast } from "react-toastify";
import Heading from "../Heading";
import HeartButton from "../HeartButton";

type Props = {
  title: string;
  locationValue: string;
  imageSrc: string;
  imageGallery?: string[];
  id: string;
  currentUser?: SafeUser | null;
};

function ListingHead({
  title,
  locationValue,
  imageSrc,
  imageGallery,
  id,
  currentUser,
}: Props) {
  const { getByValue } = useCountries();
  const location = getByValue(locationValue);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const photos = Array.from(
    new Set([imageSrc, ...(imageGallery || [])])
  ).slice(0, 5);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Could not copy link");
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
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-neutral-300 hover:bg-neutral-100 transition text-sm font-medium shrink-0"
        >
          <FiShare size={16} />
          <span>Share</span>
        </button>
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 0.8,
          delay: 0.5,
          ease: [0, 0.71, 0.2, 1.01],
        }}
        className="w-full h-[60vh] overflow-hidden rounded-xl relative"
      >
        {photos.length > 1 ? (
          <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-2 h-full">
            <div className="relative h-full">
              <Image
                src={photos[0]}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, 67vw"
                className="object-cover"
              />
            </div>
            <div
              className={`hidden md:grid gap-2 ${
                photos.length <= 3 ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              {photos.slice(1, 5).map((photo, index) => (
                <div key={photo} className="relative min-h-0">
                  <Image
                    src={photo}
                    alt={`${title} photo ${index + 2}`}
                    fill
                    sizes="16vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Image
            src={imageSrc}
            alt={title}
            fill
            sizes="100vw"
            className="object-cover w-full"
          />
        )}
        <div className="absolute top-5 right-5">
          <HeartButton listingId={id} currentUser={currentUser} />
        </div>
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => setShowAllPhotos(true)}
            className="absolute bottom-5 right-5 px-4 py-2 rounded-lg bg-white border border-neutral-300 text-sm font-semibold shadow-sm hover:shadow-md transition"
          >
            Show all photos
          </button>
        )}
      </motion.div>
      {showAllPhotos && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto p-4 sm:p-8">
          <div className="max-w-5xl mx-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between bg-white py-3">
              <Heading title={title} subtitle="Photo gallery" />
              <button
                type="button"
                onClick={() => setShowAllPhotos(false)}
                className="h-10 w-10 rounded-full border border-neutral-300 flex items-center justify-center hover:bg-neutral-100"
                aria-label="Close photo gallery"
              >
                <AiOutlineClose size={18} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-8">
              {photos.map((photo, index) => (
                <div
                  key={photo}
                  className={`relative h-72 sm:h-96 ${index === 0 ? "sm:col-span-2" : ""}`}
                >
                  <Image
                    src={photo}
                    alt={`${title} photo ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover rounded-xl"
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
