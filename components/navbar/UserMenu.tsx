"use client";

import useLoginModel from "@/hook/useLoginModal";
import useRegisterModal from "@/hook/useRegisterModal";
import useRentModal from "@/hook/useRentModal";
import { useRouter } from "next/navigation";

import { SafeUser } from "@/types";
import { signOut } from "next-auth/react";
import { useCallback, useState } from "react";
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
          <div className="hidden md:block">
            {currentUser ? (
              <Avatar src={currentUser?.image!} userName={currentUser?.name} />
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
            {currentUser ? (
              <>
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
                <MenuItem onClick={onRent} label="Host on Euphoria" />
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
