"use client";

import { SafeUser } from "@/types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";
import { BiGlobe } from "react-icons/bi";
import { BsBalloon, BsBell } from "react-icons/bs";
import { MdOutlineHomeWork } from "react-icons/md";
import Container from "../Container";
import Categories from "./Categories";
import Logo from "./Logo";
import Search from "./Search";
import UserMenu from "./UserMenu";

type Props = {
  currentUser?: SafeUser | null;
};

const listingTabs = [
  { label: "All", icon: BiGlobe },
  { label: "Homes", icon: MdOutlineHomeWork },
  { label: "Experiences", icon: BsBalloon },
  { label: "Services", icon: BsBell },
];

function Navbar({ currentUser }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const activeType = params?.get("listingType") || "All";

  const handleTabClick = (label: string) => {
    const currentQuery = params ? qs.parse(params.toString()) : {};
    const updatedQuery: Record<string, any> = { ...currentQuery };
    if (label === "All") {
      delete updatedQuery.listingType;
    } else {
      updatedQuery.listingType = label;
    }
    const url = qs.stringifyUrl(
      { url: "/", query: updatedQuery },
      { skipNull: true }
    );
    router.push(url);
  };

  return (
    <div className="fixed w-full bg-white z-10 shadow-sm">
      <div className="py-3 border-b-[1px]">
        <Container>
          <div className="flex flex-row items-center justify-between gap-3 md:gap-0">
            <Logo />
            <div className="flex flex-col items-center gap-2">
              {pathname === "/" && (
                <div className="hidden md:flex items-center gap-6">
                  {listingTabs.map((tab) => {
                    const isActive = activeType === tab.label;
                    return (
                      <button
                        key={tab.label}
                        type="button"
                        onClick={() => handleTabClick(tab.label)}
                        className={`flex items-center gap-1.5 pb-1 text-sm font-semibold border-b-2 transition ${
                          isActive
                            ? "border-neutral-900 text-neutral-900"
                            : "border-transparent text-neutral-500 hover:text-neutral-800"
                        }`}
                      >
                        <tab.icon size={16} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              <Search />
            </div>
            <UserMenu currentUser={currentUser} />
          </div>
        </Container>
      </div>
      <Categories />
    </div>
  );
}

export default Navbar;
