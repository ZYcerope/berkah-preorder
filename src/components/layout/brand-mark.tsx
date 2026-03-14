import { useId } from "react";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  tone?: "default" | "light";
};

export function BrandMark({ className, tone = "default" }: BrandMarkProps) {
  const isLight = tone === "light";
  const rawId = useId();
  const iconGradientId = `${rawId}-icon-gradient`.replace(/:/g, "");
  const accentGradientId = `${rawId}-accent-gradient`.replace(/:/g, "");
  const haloGradientId = `${rawId}-halo-gradient`.replace(/:/g, "");
  const crescentGradientId = `${rawId}-crescent-gradient`.replace(/:/g, "");

  return (
    <div
      className={cn(
        "inline-flex w-fit items-center gap-3.5 sm:gap-4",
        className,
      )}
    >
      <span className="relative inline-flex size-14 shrink-0 items-center justify-center sm:size-[3.8rem]">
        <svg
          viewBox="0 0 160 160"
          className={cn(
            "size-full overflow-visible",
            isLight
              ? "drop-shadow-[0_10px_28px_rgba(248,212,117,0.35)]"
              : "drop-shadow-[0_10px_24px_rgba(184,138,67,0.24)]",
          )}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient
              id={iconGradientId}
              x1="30"
              y1="26"
              x2="124"
              y2="126"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor={isLight ? "#FFF2BF" : "#F8E28D"} />
              <stop offset="0.42" stopColor="#E3BF49" />
              <stop offset="1" stopColor="#B9872F" />
            </linearGradient>
            <linearGradient
              id={accentGradientId}
              x1="54"
              y1="98"
              x2="104"
              y2="126"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#2D8B62" />
              <stop offset="1" stopColor="#0F5346" />
            </linearGradient>
            <radialGradient
              id={haloGradientId}
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(79 83) rotate(90) scale(60)"
            >
              <stop
                offset="0"
                stopColor={isLight ? "rgba(255,240,184,0.55)" : "#F4DB7E"}
                stopOpacity={isLight ? 0.55 : 0.44}
              />
              <stop offset="1" stopColor="#F4DB7E" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id={crescentGradientId}
              x1="88"
              y1="24"
              x2="122"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor={isLight ? "#FFF6D8" : "#FBE898"} />
              <stop offset="1" stopColor="#C59430" />
            </linearGradient>
          </defs>

          <circle cx="80" cy="82" r="56" fill={`url(#${haloGradientId})`} />

          <path
            d="M22 65H42L50 98.5C50.8 101.9 53.9 104.3 57.4 104.3H107.8C110.7 104.3 113.4 102.7 114.8 100.1L125.2 80.8"
            fill="none"
            stroke={`url(#${iconGradientId})`}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M40 65L49 98H108"
            fill="none"
            stroke={`url(#${iconGradientId})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          />
          <circle
            cx="63.5"
            cy="117.5"
            r="7.5"
            fill={`url(#${iconGradientId})`}
          />
          <circle
            cx="101.5"
            cy="117.5"
            r="7.5"
            fill={`url(#${iconGradientId})`}
          />

          <path
            d="M55 84.5C55 64.6 71.1 48.5 91 48.5C110.9 48.5 127 64.6 127 84.5V87H55V84.5Z"
            fill={`url(#${iconGradientId})`}
          />
          <path
            d="M62.5 83.5C62.5 67.6 75.4 54.7 91.3 54.7C107.2 54.7 120.1 67.6 120.1 83.5V87H62.5V83.5Z"
            fill="rgba(255,255,255,0.16)"
          />
          <path
            d="M72 56.5L91 42L109.5 56.5"
            fill={`url(#${iconGradientId})`}
          />
          <path d="M55 87H127V96.5H55V87Z" fill="rgba(143,105,25,0.42)" />
          <path
            d="M60 87V103.5"
            stroke="rgba(116,82,18,0.38)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M74 87V103.5"
            stroke="rgba(116,82,18,0.38)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M88 87V103.5"
            stroke="rgba(116,82,18,0.38)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M102 87V103.5"
            stroke="rgba(116,82,18,0.38)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M116 87V103.5"
            stroke="rgba(116,82,18,0.38)"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <path d="M49 55.5H62V98H49V55.5Z" fill={`url(#${iconGradientId})`} />
          <path
            d="M55.5 39L62 48H49L55.5 39Z"
            fill={`url(#${iconGradientId})`}
          />
          <path
            d="M52 62.5H59"
            stroke="rgba(255,255,255,0.32)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M60.5 98C69 99.5 78.7 102.5 86.4 106.8C91.1 109.4 95.3 112.6 99.9 115.2C110.5 121.3 123.7 123.8 138 121.4C124.5 131.3 108.6 136.8 90.5 138.1C103.8 139.1 116.2 138.2 127.9 135.5C118.7 143.2 105.6 147 88.8 146.8C73.6 146.6 62.1 143.5 54.1 137.8C69.6 131.2 85.1 124.5 100.6 117.8C89.7 119.5 79.3 120.1 69.4 119.4C60.1 118.8 52.1 117.2 45.2 114.8C50.8 109.7 56 104.1 60.5 98Z"
            fill={`url(#${iconGradientId})`}
          />
          <path
            d="M55.4 104.4C63.6 103.8 71.5 104.5 79.2 106.5C83.9 107.7 88.5 109.4 93.1 111.1C90.2 112.3 87.3 113.2 84.2 113.8C78 115 71.7 115 65.2 113.8C60.8 113 56.6 111.8 52.4 110.1C53.6 108.3 54.6 106.4 55.4 104.4Z"
            fill={`url(#${accentGradientId})`}
          />

          <path
            d="M106.8 26.5C101.5 31 98.2 37.8 98.2 45.4C98.2 58.9 109.1 69.8 122.6 69.8C127.5 69.8 132.1 68.4 136 66.2C131.5 73.4 123.4 78.2 114.1 78.2C100.1 78.2 88.8 66.9 88.8 52.9C88.8 41.1 96.8 31.1 107.7 28L106.8 26.5Z"
            fill={`url(#${crescentGradientId})`}
          />
          <path
            d="M126.8 33.4L129.3 39.2L135.6 39.7L130.8 43.9L132.3 50L126.8 46.6L121.4 50L122.9 43.9L118.1 39.7L124.4 39.2L126.8 33.4Z"
            fill={`url(#${crescentGradientId})`}
          />
        </svg>
      </span>

      <span className="min-w-0">
        <span
          className={cn(
            "font-display block truncate text-[1.12rem] font-semibold tracking-[-0.045em] sm:text-[1.24rem]",
            isLight
              ? "bg-[linear-gradient(90deg,#fff3cb_0%,#f0ca65_38%,#ffffff_100%)] bg-clip-text text-transparent"
              : "bg-[linear-gradient(90deg,#c39238_0%,#e6cd74_32%,#1b674f_68%,#0f5346_100%)] bg-clip-text text-transparent",
          )}
        >
          BerkahPreorder
        </span>
      </span>
    </div>
  );
}
