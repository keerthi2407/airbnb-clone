"use client";

import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import Container from "@/components/Container";
import Heading from "@/components/Heading";
import { SafeUser } from "@/types";
import axios from "axios";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { BsPatchCheckFill } from "react-icons/bs";
import { toast } from "react-toastify";

type Props = {
  currentUser: SafeUser;
};

function ProfileClient({ currentUser }: Props) {
  const router = useRouter();
  const [name, setName] = useState(currentUser.name || "");
  const [phone, setPhone] = useState(currentUser.phone || "");
  const [bio, setBio] = useState(currentUser.bio || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    setIsSaving(true);
    try {
      await axios.patch("/api/profile", {
        name,
        phone,
        bio,
        image: currentUser.image,
      });
      toast.success("Profile updated!");
      router.refresh();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Container>
      <div className="pt-8 max-w-3xl mx-auto">
        <Heading title="My Profile" subtitle="Manage your Euphoria account" />
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border border-silver rounded-2xl p-6 flex flex-col items-center text-center gap-3 bg-pearl shadow-sm h-fit">
            <Avatar src={currentUser.image} userName={name || currentUser.name} />
            <div>
              <p className="font-bold text-lg">{name || currentUser.name}</p>
              <p className="text-xs text-neutral-500">{currentUser.email}</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <BsPatchCheckFill size={14} />
              <span>Verified member</span>
            </div>
            <p className="text-xs text-neutral-400">
              Joined {format(new Date(currentUser.createdAt), "MMMM yyyy")}
            </p>
          </div>

          <form
            onSubmit={handleSave}
            className="md:col-span-2 border border-silver rounded-2xl p-6 flex flex-col gap-5 bg-pearl shadow-sm"
          >
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSaving}
                className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isSaving}
                placeholder="+91 98765 43210"
                className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">
                About You
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                disabled={isSaving}
                placeholder="Tell hosts and guests a little about yourself..."
                className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-black"
              />
            </div>

            <div className="w-40">
              <Button
                label={isSaving ? "Saving..." : "Save Profile"}
                disabled={isSaving}
                onClick={() => {}}
              />
            </div>
          </form>
        </div>
      </div>
    </Container>
  );
}

export default ProfileClient;
