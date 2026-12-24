"use client";

import { useTranslations } from "next-intl";
import useFindoraModal from "@/hook/useFindoraModal";
import { SafeUser } from "@/types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiHome } from "react-icons/fi";
import FindoraLogo from "../FindoraLogo";
import LanguageSelector from "./LanguageSelector";
import Logo from "./Logo";
import Search from "./Search";
import UserMenu from "./UserMenu";

type Props = {
  currentUser?: SafeUser | null;
};

function Navbar({ currentUser }: Props) {
  const t = useTranslations("Navbar");
  const findoraModal = useFindoraModal();
  const pathname = usePathname();

  return (
    <div className="fixed w-full bg-pearl/95 backdrop-blur-sm z-10 shadow-sm border-b border-silver/70">
      <div className="py-3 border-b border-silver">
        <div className="max-w-[2520px] mx-auto px-4 md:px-6">
          <div className="flex flex-row items-center justify-between gap-4 lg:gap-6">
            <Logo />
            <div className="flex flex-row items-center justify-center gap-3 flex-1 min-w-0">
              <Search />
              <button
                type="button"
                onClick={findoraModal.onOpen}
                aria-label="Open Findora Stay Finder"
                className="group relative inline-flex items-center gap-2 rounded-full border border-silver bg-gradient-to-r from-powder/80 via-pearl to-lilac/80 px-4 py-2 text-sm font-semibold text-neutral-900 shadow-sm hover:from-powder hover:to-lilac hover:shadow-euphoria transition-all duration-300 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <FindoraLogo size="sm" />
                <span className="hidden sm:inline tracking-wide text-neutral-900">
                  {t("findora")}
                </span>
              </button>
            </div>
            <div className="flex flex-row items-center gap-2.5 lg:gap-3 shrink-0">
              <Link
                href="/"
                aria-label={t("home")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs sm:text-sm font-medium transition-all duration-300 shrink-0 whitespace-nowrap hover:shadow-euphoria ${
                  pathname === "/"
                    ? "border-slate-muted bg-powder/70 text-neutral-900 font-semibold"
                    : "border-silver bg-pearl text-neutral-800 hover:bg-powder/40 hover:shadow-sm"
                }`}
              >
                <FiHome className="w-4 h-4 text-neutral-700 shrink-0" />
                <span className="hidden xl:inline">{t("home")}</span>
              </Link>
              <LanguageSelector />
              <UserMenu currentUser={currentUser} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Navbar;
