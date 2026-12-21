"use client";

import useLoginModel from "@/hook/useLoginModal";
import useRegisterModal from "@/hook/useRegisterModal";
import useRentModal from "@/hook/useRentModal";
import { useRouter } from "next/navigation";

import { SafeUser } from "@/types";
import { signOut } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { AiOutlineMenu } from "react-icons/ai";
import { FaUser } from "react-icons/fa";
import Avatar from "../Avatar";
import MenuItem from "./MenuItem";

type Props = {
  currentUser?: SafeUser | null;
};

function UserMenu({ currentUser }: Props) {
  const router = useRouter();
  const registerModel = useRegisterModal();
  const loginModel = useLoginModel();
  const rentModel = useRentModal();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<{
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null>(null);

  useEffect(() => {
    if (currentUser) {
      setSessionUser(null);
      return;
    }
    fetch("/api/auth/session")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.email) {
          setSessionUser(data.user);
        }
      })
      .catch(() => {});
  }, [currentUser]);

  const activeUser = currentUser || sessionUser;

  const toggleOpen = useCallback(() => {
    setIsOpen((value) => !value);
  }, []);

  const onRent = useCallback(() => {
    setIsOpen(false);
    if (!currentUser) {
      return loginModel.onOpen();
    }

    rentModel.onOpen();
  }, [currentUser, loginModel, rentModel]);

  const navigateTo = useCallback(
    (path: string) => {
      setIsOpen(false);
      router.push(path);
    },
    [router]
  );

  return (
    <div className="relative">
      <div className="flex flex-row items-center gap-3">
        <div
          className="hidden md:block text-sm font-semibold py-3 px-4 rounded-full hover:bg-powder/50 transition cursor-pointer text-neutral-800"
          onClick={onRent}
        >
          Host on Euphoria
        </div>
        <div
          onClick={toggleOpen}
          className="p-4 md:py-1 md:px-2 border border-silver bg-pearl flex flex-row items-center gap-3 rounded-full cursor-pointer hover:bg-powder/30 hover:shadow-sm transition text-neutral-800"
        >
          <AiOutlineMenu />
          <div className="hidden md:flex items-center gap-2">
            {activeUser ? (
              <>
                <Avatar src={activeUser?.image!} userName={activeUser?.name} />
                {activeUser?.name && (
                  <span className="text-xs font-semibold text-neutral-800 max-w-[100px] truncate pr-1">
                    {activeUser.name.split(" ")[0]}
                  </span>
                )}
              </>
            ) : (
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-lilac border border-silver text-pearl">
                <FaUser size={14} />
              </span>
            )}
          </div>
        </div>
      </div>
      {isOpen && (
        <div className="absolute rounded-xl shadow-md border border-silver w-[40vw] md:w-3/4 bg-pearl overflow-hidden right-0 top-12 text-sm">
          <div className="flex flex-col cursor-pointer">
            {activeUser ? (
              <>
                <div className="px-4 py-3 border-b border-silver/60 bg-white/60">
                  <p className="font-bold text-xs text-neutral-900 truncate">
                    {activeUser.name || "Euphoria User"}
                  </p>
                  <p className="text-[11px] text-neutral-500 truncate">
                    {activeUser.email}
                  </p>
                </div>
                <MenuItem
                  onClick={() => navigateTo("/trips")}
                  label="My trips"
                />
                <MenuItem
                  onClick={() => navigateTo("/favorites")}
                  label="My favorites"
                />
                <MenuItem
                  onClick={() => navigateTo("/reservations")}
                  label="My reservations"
                />
                <MenuItem
                  onClick={() => navigateTo("/properties")}
                  label="My properties"
                />
                <MenuItem
                  onClick={() => navigateTo("/messages")}
                  label="Messages"
                />
                <MenuItem
                  onClick={() => navigateTo("/profile")}
                  label="My profile"
                />
                <div className="md:hidden">
                  <MenuItem onClick={onRent} label="Host on Euphoria" />
                </div>
                <hr />
                <MenuItem
                  onClick={() => {
                    setIsOpen(false);
                    signOut();
                  }}
                  label="Logout"
                />
              </>
            ) : (
              <>
                <MenuItem
                  onClick={() => {
                    setIsOpen(false);
                    loginModel.onOpen();
                  }}
                  label="Login"
                />
                <MenuItem
                  onClick={() => {
                    setIsOpen(false);
                    registerModel.onOpen();
                  }}
                  label="Sign up"
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserMenu;
