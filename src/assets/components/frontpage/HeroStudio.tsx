"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { TechDownStudio } from "@/app/(storefront)/produkter/utekos-techdown/3d/TechDownStudio";
import styles from "./HeroSection.module.css";

export function HeroStudio() {
  const router = useRouter();
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [Studio, setStudio] = useState<typeof TechDownStudio | null>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hero = button.current?.closest("section");
    if (!hero) return;
    const motion = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    function light(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== "mouse" || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!hero) return;
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        hero.style.setProperty("--light-x", x * 15 + "%");
        hero.style.setProperty("--light-y", y * 10 + "%");
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      hero?.style.removeProperty("--light-x");
      hero?.style.removeProperty("--light-y");
    }
    hero.addEventListener("pointermove", light);
    hero.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      hero.removeEventListener("pointermove", light);
      hero.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
      reset();
    };
  }, []);

  async function show() {
    if (!dialog.current?.showModal) {
      router.push("/produkter/utekos-techdown/3d");
      return;
    }
    dialog.current.showModal();
    setOpen(true);
    if (Studio) return;
    setFailed(false);
    try {
      const { TechDownStudio } = await import(
        "@/app/(storefront)/produkter/utekos-techdown/3d/TechDownStudio"
      );
      setStudio(() => TechDownStudio);
    } catch {
      setFailed(true);
    }
  }

  function close() {
    dialog.current?.close();
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.launch}
        onClick={show}
        aria-haspopup="dialog"
        aria-label="Se i 3D"
      >
        <Box aria-hidden strokeWidth={1.5} /> Se i 3D
      </button>
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label="TechDown i 3D"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={() => {
          setOpen(false);
          button.current?.focus({ preventScroll: true });
        }}
      >
        {open &&
          (Studio ? (
            <Studio onDismiss={close} />
          ) : (
            <div className={styles.wait} role="status">
              {failed ? (
                <Link prefetch={false} href="/produkter/utekos-techdown/3d">
                  Kunne ikke laste inn. Åpne 3D-siden
                </Link>
              ) : (
                "Laster 3D …"
              )}
              <button type="button" onClick={close} aria-label="Lukk 3D-visningen">
                <X aria-hidden />
              </button>
            </div>
          ))}
      </dialog>
    </>
  );
}
