"use client";

import { useTranslations } from "next-intl";
import { CldUploadWidget } from "next-cloudinary";
import Image from "next/image";
import React, { useCallback, useState } from "react";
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
  const [urlInput, setUrlInput] = useState("");
  const cloudinaryPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const addPhotoUrl = useCallback(
    (url: string) => {
      if (!url) return;
      onChange(url);
      if (onChangeImages) {
        const next = Array.from(new Set([...images, url])).slice(0, maxFiles);
        onChangeImages(next);
      }
    },
    [onChange, onChangeImages, images, maxFiles]
  );

  const handleCallback = useCallback(
    (result: any) => {
      const url = result?.info?.secure_url;
      if (url) addPhotoUrl(url);
    },
    [addPhotoUrl]
  );

  const handleLocalFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, maxFiles);
    for (const file of files) {
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new window.Image();
          img.onload = () => {
            const maxW = 1000;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext("2d");
            ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.78));
          };
          img.onerror = () => resolve(String(reader.result || ""));
          img.src = String(reader.result || "");
        };
        reader.readAsDataURL(file);
      });
      if (dataUrl) addPhotoUrl(dataUrl);
    }
    e.target.value = "";
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    addPhotoUrl(trimmed);
    setUrlInput("");
  };

  return (
    <div className="flex flex-col gap-3">
      {cloudinaryPreset ? (
        <CldUploadWidget
          onUpload={handleCallback}
          uploadPreset={cloudinaryPreset}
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
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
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
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <label className="cursor-pointer rounded-lg border border-silver bg-powder/40 hover:bg-powder/70 px-3.5 py-2 text-xs font-semibold text-neutral-900 text-center transition shrink-0">
          Upload from device
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleLocalFiles}
            className="hidden"
          />
        </label>
        <div className="flex flex-1 gap-1.5">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Or paste image URL (https://...)"
            className="flex-1 rounded-lg border border-silver bg-pearl px-3 py-1.5 text-xs outline-none focus:border-neutral-900"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 transition shrink-0"
          >
            Add
          </button>
        </div>
      </div>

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
