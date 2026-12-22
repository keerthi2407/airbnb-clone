"use client";

import { useTranslations } from "next-intl";
import { AiOutlineCar, AiOutlineWifi } from "react-icons/ai";
import { BiCctv } from "react-icons/bi";
import { BsFire } from "react-icons/bs";
import { FaFireExtinguisher } from "react-icons/fa";
import { GiButterflyFlower } from "react-icons/gi";
import { GrWorkshop } from "react-icons/gr";
import { MdOutlineBathtub, MdOutlineCoffeeMaker } from "react-icons/md";
import { RiSafeLine } from "react-icons/ri";

const offersRowOne = [
  { key: "gardenView", icon: GiButterflyFlower },
  { key: "hotWater", icon: BsFire },
  { key: "wifi", icon: AiOutlineWifi },
  { key: "coffee", icon: MdOutlineCoffeeMaker },
  { key: "securityCameras", icon: BiCctv },
] as const;

const offersRowTwo = [
  { key: "bathtub", icon: MdOutlineBathtub },
  { key: "workspace", icon: GrWorkshop },
  { key: "safe", icon: RiSafeLine },
  { key: "freeParking", icon: AiOutlineCar },
  { key: "fireExtinguisher", icon: FaFireExtinguisher },
] as const;

type Props = {};

function Offers({}: Props) {
  const t = useTranslations("Listing");

  return (
    <div>
      <p className="text-xl font-semibold">{t("whatThisPlaceOffers")}</p>
      <div className="flex justify-start space-x-12 pt-6">
        <div className="flex flex-col gap-2">
          {offersRowOne.map((item, index) => (
            <div
              key={index}
              className="flex justify-start items-center text-center gap-4 my-1 cursor-pointer"
            >
              <item.icon size={25} className="text-gray-700" />
              <p className="text-neutral-500">{t(`amenities.${item.key}`)}</p>
            </div>
          ))}
        </div>
        {/* another row */}
        <div className="flex flex-col gap-2">
          {offersRowTwo.map((item, index) => (
            <div
              key={index}
              className="flex justify-start items-center text-center gap-4 my-1 cursor-pointer"
            >
              <item.icon size={25} className="text-gray-700" />
              <p className="text-neutral-500">{t(`amenities.${item.key}`)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Offers;
