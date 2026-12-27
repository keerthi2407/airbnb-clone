"use client";

import React, { useCallback, useEffect, useState } from "react";
import { IoMdClose } from "react-icons/io";
import Button from "../Button";

type Props = {
  isOpen?: boolean;
  onClose: () => void;
  onSubmit: () => void;
  title?: string;
  body?: React.ReactElement;
  footer?: React.ReactElement;
  actionLabel: string;
  disabled?: boolean;
  secondaryAction?: () => void;
  secondaryActionLabel?: string;
};

function Modal({
  isOpen,
  onClose,
  onSubmit,
  title,
  body,
  actionLabel,
  footer,
  disabled,
  secondaryAction,
  secondaryActionLabel,
}: Props) {
  const [showModal, setShowModal] = useState(isOpen);

  useEffect(() => {
    setShowModal(isOpen);
  }, [isOpen]);

  const handleClose = useCallback(() => {
    if (disabled) {
      return;
    }

    setShowModal(false);
    setTimeout(() => {
      onClose();
    }, 300);
  }, [disabled, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  const handleSubmit = useCallback(() => {
    if (disabled) {
      return;
    }

    onSubmit();
  }, [onSubmit, disabled]);

  const handleSecondAction = useCallback(() => {
    if (disabled || !secondaryAction) {
      return;
    }

    secondaryAction();
  }, [disabled, secondaryAction]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        onClick={handleClose}
        className="justify-center items-center flex overflow-hidden fixed inset-0 z-50 p-4 outline-none focus:outline-none bg-neutral-900/45 backdrop-blur-sm"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full md:w-4/6 lg:w-3/6 xl:w-2/5 max-h-[90vh] mx-auto flex flex-col"
        >
          <div
            className={`translate duration-300 flex flex-col max-h-[90vh] ${
              showModal ? "translate-y-0" : "translate-y-full"
            } ${showModal ? "opacity-100" : "opacity-0"}`}
          >
            <div className="translate max-h-[90vh] border border-silver rounded-2xl shadow-xl relative flex flex-col w-full bg-pearl outline-none focus:outline-none overflow-hidden">
              <div className="shrink-0 flex items-center px-6 py-4 justify-center relative border-b border-silver bg-pearl">
                <div className="text-lg font-semibold pr-8">{title}</div>
                <button
                  type="button"
                  aria-label="Close"
                  className="p-2 rounded-full border-0 text-neutral-700 hover:bg-powder/50 hover:text-neutral-900 transition absolute right-4 cursor-pointer"
                  onClick={handleClose}
                >
                  <IoMdClose size={20} />
                </button>
              </div>
              <div className="relative p-6 flex-auto overflow-y-auto">{body}</div>
              <div className="shrink-0 flex flex-col gap-2 p-5 border-t border-silver/70 bg-pearl">
                <div className="flex flex-row items-center gap-4 w-full">
                  {secondaryAction && secondaryActionLabel && (
                    <Button
                      outline
                      disabled={disabled}
                      label={secondaryActionLabel}
                      onClick={handleSecondAction}
                    />
                  )}
                  <Button
                    disabled={disabled}
                    label={actionLabel}
                    onClick={handleSubmit}
                  />
                </div>
                {footer}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Modal;
