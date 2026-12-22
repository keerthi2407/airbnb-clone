"use client";

import { useTranslations } from "next-intl";
import { CldUploadWidget } from "next-cloudinary";
import Image from "next/image";
import React, { useCallback } from "react";
import { TbPhotoPlus } from "react-icons/tb";

declare global {
  var cloudinary: any;
}

type Props = {
  onChange: (value: string) => void;
  value: string;
  images?: string[];
  onChangeImages?: (urls: string[]) => void;
  maxFiles?: number;
};

function ImageUpload({
  onChange,
  value,
  images = [],
  onChangeImages,
  maxFiles = 5,
}: Props) {
  const t = useTranslations("Modals");
  const handleCallback = useCallback(
    (result: any) => {
      const url = result?.info?.secure_url;
      if (!url) return;
      onChange(url);
      if (onChangeImages) {
        const next = Array.from(new Set([...images, url])).slice(0, maxFiles);
        onChangeImages(next);
      }
    },
    [onChange, onChangeImages, images, maxFiles]
  );

  return (
    <div className="flex flex-col gap-3">
      <CldUploadWidget
        onUpload={handleCallback}
        uploadPreset={
          process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "cptcecyi"
        }
        options={{
          maxFiles,
        }}
      >
        {({ open }) => {
          return (
            <div
              onClick={() => open?.()}
              className="relative cursor-pointer hover:opacity-70 transition border-dashed border-2 p-16 border-neutral-300 flex flex-col justify-center items-center gap-4 text-neutral-600 rounded-xl"
            >
              <TbPhotoPlus size={46} />
              <div className="font-semibold text-base">
                {t("clickToUpload", { max: maxFiles })}
              </div>
              {value && images.length <= 1 && (
                <div className="absolute inset-0 w-full h-full rounded-xl overflow-hidden">
                  <Image
                    alt="uploaded"
                    fill
                    style={{ objectFit: "cover" }}
                    src={value}
                  />
                </div>
              )}
            </div>
          );
        }}
      </CldUploadWidget>
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, idx) => (
            <div
              key={img + idx}
              className="relative h-20 rounded-lg overflow-hidden border"
            >
              <Image src={img} alt={`Photo ${idx + 1}`} fill className="object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ImageUpload;
