"use client";

import { useTranslations } from "next-intl";
import { BiBed } from "react-icons/bi";
import { IoBedOutline } from "react-icons/io5";

type Props = {};

function Sleep({}: Props) {
  const t = useTranslations("Listing");

  return (
    <div>
      <p className="text-xl font-semibold">{t("whereYoullSleep")}</p>
      <div className="flex justify-between pt-6">
        <div className="border border-black rounded-md cursor-pointer">
          <div className="flex flex-col justify-start items-start px-6 py-6 gap-1 text-center">
            <IoBedOutline size={25} />
            <p className="text-lg text-black font-medium">
              {t("bedroom", { num: 1 })}
            </p>
            <p className="text-sm text-neutral-500">{t("kingBed")}</p>
          </div>
        </div>
        <div className="border border-black rounded-md cursor-pointer">
          <div className="flex flex-col justify-start items-start px-6 py-6 gap-1 text-center">
            <IoBedOutline size={25} />
            <p className="text-lg text-black font-medium">
              {t("bedroom", { num: 2 })}
            </p>
            <p className="text-sm text-neutral-500">{t("queenBed")}</p>
          </div>
        </div>
        <div className="border border-black rounded-md cursor-pointer">
          <div className="flex flex-col justify-start items-start px-6 py-6 gap-1 text-center">
            <div className="flex justify-between gap-2">
              <IoBedOutline size={25} />
              <BiBed size={25} />
            </div>
            <p className="text-lg text-black font-medium">
              {t("bedroom", { num: 3 })}
            </p>
            <p className="text-sm text-neutral-500">{t("queenSingleBed")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sleep;
