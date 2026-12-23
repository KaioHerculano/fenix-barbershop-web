import type { HaircutStyle } from "@/shared/config/haircuts";

const HAIR_PATHS: Record<HaircutStyle["meshKey"], string> = {
  midFade:
    "M88 114 C88 70, 112 50, 136 52 C160 54, 174 74, 172 114 C152 96, 108 96, 88 114 Z",
  buzzCut:
    "M88 114 C90 74, 108 58, 130 58 C152 58, 170 74, 172 114 C150 100, 110 100, 88 114 Z",
  pompadour:
    "M86 112 C86 68, 114 42, 146 50 C172 56, 178 86, 170 112 C152 92, 108 92, 86 112 Z",
  mullet:
    "M86 118 C86 72, 112 52, 132 52 C154 52, 174 72, 174 120 L180 186 C168 180, 160 164, 158 144 C144 106, 114 102, 86 118 Z",
};

export function HaircutStageFallback({
  activeStyle,
}: {
  readonly activeStyle: HaircutStyle;
}) {
  return (
    <div
      data-testid="haircut-stage-fallback"
      className="flex h-full w-full items-center justify-center select-none"
    >
      <svg
        viewBox="0 0 260 320"
        fill="none"
        aria-hidden="true"
        className="h-72 w-56 sm:h-80 sm:w-64"
      >
        <defs>
          <radialGradient id="bust-studio-key" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#E09F5A" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#2A2A2F" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#141417" stopOpacity="1" />
          </radialGradient>
        </defs>
        <ellipse
          cx="130"
          cy="165"
          rx="86"
          ry="112"
          stroke="#C88A4B"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <path
          d="M54 292 C58 242, 86 228, 106 218 L108 184 C94 172, 86 146, 88 118 C90 80, 108 62, 130 62 C152 62, 170 80, 172 118 C174 146, 166 172, 152 184 L154 218 C174 228, 202 242, 206 292 Z"
          fill="url(#bust-studio-key)"
          stroke="#26262B"
          strokeWidth="1"
        />
        <path
          d={HAIR_PATHS[activeStyle.meshKey]}
          fill="#1B1918"
          stroke="#C88A4B"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
