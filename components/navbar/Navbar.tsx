"use client";

import useFindoraModal from "@/hook/useFindoraModal";
import { SafeUser } from "@/types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";
import { BiGlobe } from "react-icons/bi";
import { BsBalloon, BsBell } from "react-icons/bs";
import { MdOutlineHomeWork } from "react-icons/md";
import Container from "../Container";
import FindoraLogo from "../FindoraLogo";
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
  const findoraModal = useFindoraModal();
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
              <div className="flex flex-row items-center gap-2 sm:gap-3">
                <Search />
                <button
                  type="button"
                  onClick={findoraModal.onOpen}
                  aria-label="Open Findora Stay Finder"
                  className="group relative inline-flex items-center gap-2.5 rounded-full border border-rose-300/70 bg-neutral-950 px-3.5 py-1.5 text-sm font-semibold text-white shadow-[0_0_16px_rgba(244,63,94,0.28)] hover:shadow-[0_0_22px_rgba(34,211,238,0.45)] hover:border-cyan-400/70 transition-all duration-300 cursor-pointer shrink-0"
                >
                  <FindoraLogo size="sm" />
                  <span className="hidden sm:inline bg-gradient-to-r from-white via-rose-100 to-cyan-200 bg-clip-text text-transparent tracking-wide">
                    Findora
                  </span>
                </button>
              </div>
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
