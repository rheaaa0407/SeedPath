import type { FundingScore } from "@/lib/types";

/** One seed per check. A passed check has sprouted, a missed one is still in the soil. */
export function SeedRow({ checks }: Pick<FundingScore, "checks">) {
  return (
    <ul className="grid sm:grid-cols-5">
      {checks.map(({ label, passed }, index) => (
        <li key={label} className="flex items-center gap-4 sm:flex-col sm:gap-2 sm:text-center">
          <svg
            viewBox="0 0 120 96"
            className="w-24 shrink-0 overflow-visible sm:w-full"
            preserveAspectRatio="xMidYMax meet"
            aria-hidden
          >
            {/* Slightly wide, so neighbouring soil joins without a seam. */}
            <rect x="-0.5" y="68" width="121" height="28" className="fill-soil" />
            {passed ? (
              <g className="sprout" style={{ animationDelay: `${index * 110}ms` }}>
                <path
                  d="M60 69C60 52 59 42 60 26"
                  className="fill-none stroke-leaf"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path d="M60 46C44 47 33 39 30 24C47 23 58 31 60 46Z" className="fill-leaf" />
                <path d="M60 34C61 19 71 9 88 8C88 24 77 34 60 34Z" className="fill-best" />
              </g>
            ) : (
              <ellipse cx="60" cy="82" rx="8" ry="5.5" className="fill-marigold" />
            )}
          </svg>
          <span className="text-sm leading-snug sm:px-2">
            <span className="block font-semibold">{label}</span>
            <span className="text-muted">{passed ? "20 points" : "0 of 20 points"}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
