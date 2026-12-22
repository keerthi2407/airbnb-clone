"use client";

import { useTranslations } from "next-intl";
import useFindoraModal from "@/hook/useFindoraModal";
import { SafeUser } from "@/types";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";
import { BiGlobe } from "react-icons/bi";
import { BsBalloon, BsBell } from "react-icons/bs";
import { FiHome } from "react-icons/fi";
import { MdOutlineHomeWork } from "react-icons/md";
import Container from "../Container";
import FindoraLogo from "../FindoraLogo";
import Categories from "./Categories";
import LanguageSelector from "./LanguageSelector";
import Logo from "./Logo";
import Search from "./Search";
import UserMenu from "./UserMenu";

type Props = {
  currentUser?: SafeUser | null;
};

const listingTabs = [
  { label: "All", key: "all" as const, icon: BiGlobe },
  { label: "Homes", key: "homes" as const, icon: MdOutlineHomeWork },
  { label: "Experiences", key: "experiences" as const, icon: BsBalloon },
  { label: "Services", key: "services" as const, icon: BsBell },
];

function Navbar({ currentUser }: Props) {
  const t = useTranslations("Navbar");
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
    <div className="fixed w-full bg-pearl/95 backdrop-blur-sm z-10 shadow-sm border-b border-silver/70">
      <div className="py-3 border-b border-silver">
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
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border transition ${
                          isActive
                            ? "bg-powder/70 border-silver text-neutral-900"
                            : "border-transparent text-slate-muted hover:text-neutral-900 hover:bg-powder/30"
                        }`}
                      >
                        <tab.icon size={16} />
                        <span>{t(tab.key)}</span>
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
                  className="group relative inline-flex items-center gap-2.5 rounded-full border border-silver bg-gradient-to-r from-powder/80 via-pearl to-lilac/80 px-3.5 py-1.5 text-sm font-semibold text-neutral-900 shadow-sm hover:from-powder hover:to-lilac transition-all duration-300 cursor-pointer shrink-0"
                >
                  <FindoraLogo size="sm" />
                  <span className="hidden sm:inline tracking-wide text-neutral-900">
                    {t("findora")}
                  </span>
                </button>
              </div>
            </div>
            <div className="flex flex-row items-center gap-2 sm:gap-3">
              <Link
                href="/"
                aria-label={t("home")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium transition shrink-0 ${
                  pathname === "/"
                    ? "border-slate-muted bg-powder/70 text-neutral-900 font-semibold"
                    : "border-silver bg-pearl text-neutral-800 hover:bg-powder/40 hover:shadow-sm"
                }`}
              >
                <FiHome className="w-4 h-4 text-neutral-700 shrink-0" />
                <span className="hidden md:inline">{t("home")}</span>
              </Link>
              <LanguageSelector />
              <UserMenu currentUser={currentUser} />
            </div>
          </div>
        </Container>
      </div>
      <Categories />
    </div>
  );
}

export default Navbar;
