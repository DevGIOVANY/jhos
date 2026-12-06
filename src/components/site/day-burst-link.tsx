"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { useStarBurst } from "@/components/site/star-burst";

type DayBurstLinkProps = {
  href: string;
  className?: string;
  "aria-label"?: string;
  intensity?: "normal" | "grand";
  delayMs?: number;
  children: React.ReactNode;
};

export function DayBurstLink({
  href,
  className,
  "aria-label": ariaLabel,
  intensity = "grand",
  delayMs = 340,
  children,
}: DayBurstLinkProps) {
  const router = useRouter();
  const { reduceMotion, triggerFromEvent } = useStarBurst();
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    triggerFromEvent(event, intensity);

    if (reduceMotion) return;

    event.preventDefault();
    router.prefetch(href);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      router.push(href);
    }, delayMs);
  };

  return (
    <Link href={href} onClick={handleClick} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
