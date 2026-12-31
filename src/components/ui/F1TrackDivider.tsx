import { useState } from "react";

interface F1TrackDividerProps {
  index: number;
  reducedMotion: boolean;
}

/**
 * Precision antique-gold modern ground-effect F1 side-profile racing along
 * the hairline divider between flagship projects, with a realistic fading
 * telemetry trail, pulsing FIA rear rain light, metallic bodywork shading,
 * and titanium spark glint on hover/click DRS boost.
 */
export function F1TrackDivider({ index, reducedMotion }: F1TrackDividerProps) {
  const [drs, setDrs] = useState(false);

  const durationSec = drs ? 3.0 : 9.2 + (index % 3) * 2.1;
  const delaySec = -(index * 2.7);
  const reverse = index % 2 === 1;
  const gradId = `f1-body-grad-${index}`;
  const tireId = `f1-tire-grad-${index}`;

  return (
    <div
      onMouseEnter={() => setDrs(true)}
      onMouseLeave={() => setDrs(false)}
      onClick={() => {
        setDrs(true);
        window.setTimeout(() => setDrs(false), 1800);
      }}
      title="Hover or click for DRS boost"
      className="group relative h-9 w-full cursor-pointer overflow-hidden"
    >
      {/* Crisp base hairline asphalt track */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[22px] h-px bg-white/10"
      />
      <style>{`
        @keyframes f1SweepRight {
          0% { transform: translateX(-220px); opacity: 0; }
          5% { opacity: 1; }
          92% { opacity: 1; }
          100% { transform: translateX(calc(100vw + 220px)); opacity: 0; }
        }
        @keyframes f1SweepLeft {
          0% { transform: translateX(calc(100vw + 220px)) scaleX(-1); opacity: 0; }
          5% { opacity: 1; }
          92% { opacity: 1; }
          100% { transform: translateX(-220px) scaleX(-1); opacity: 0; }
        }
        @keyframes f1WheelSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes f1RainBlink {
          0%, 45% { opacity: 1; }
          55%, 100% { opacity: 0.25; }
        }
      `}</style>

      {/* Subtle gold track sheen on hover */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-[22px] h-px transition-opacity duration-300 ${
          drs ? "opacity-85" : "opacity-0 group-hover:opacity-60"
        }`}
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(198,164,106,0.8) 50%, transparent 100%)",
        }}
      />

      {/* Racing F1 car + twin aero trail + titanium sparks riding cleanly on the line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[7px] flex items-end"
        style={
          reducedMotion
            ? { left: "12%", opacity: 0.85 }
            : {
                animation: `${reverse ? "f1SweepLeft" : "f1SweepRight"} ${durationSec}s linear ${delaySec}s infinite`,
              }
        }
      >
        {/* Layered aero wake & glowing diffuser trail */}
        <div className="relative mb-[1px] flex flex-col items-end" style={{ marginRight: "-3px" }}>
          {/* Upper wingtip vapor line */}
          <span
            className="mb-[5px] h-[0.8px] transition-all duration-300"
            style={{
              width: drs ? "155px" : "92px",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 55%, rgba(243,240,233,0.45) 100%)",
            }}
          />
          {/* Main exhaust/DRS heat trail */}
          <span
            className="h-[1.4px] transition-all duration-300"
            style={{
              width: drs ? "175px" : "104px",
              background: drs
                ? "linear-gradient(90deg, transparent 0%, rgba(255,140,70,0.18) 45%, rgba(255,220,130,0.92) 92%, rgba(255,255,255,0.95) 100%)"
                : "linear-gradient(90deg, transparent 0%, rgba(198,164,106,0.12) 55%, rgba(230,201,139,0.75) 100%)",
              boxShadow: drs
                ? "0 0 12px rgba(255,214,122,0.75)"
                : "0 0 5px rgba(198,164,106,0.3)",
            }}
          />
          {/* Tiny dashed titanium spark glints during DRS */}
          {drs && (
            <span
              className="mt-[2px] h-[1px] w-[72px]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, transparent 0 7px, rgba(255,228,150,0.95) 7px 11px, transparent 11px 16px)",
              }}
            />
          )}
        </div>

        {/* High-detail metallic antique-gold modern F1 side-profile SVG */}
        <svg
          width="66"
          height="16"
          viewBox="0 0 66 16"
          fill="none"
          className="shrink-0"
          style={{
            filter: drs
              ? "drop-shadow(0 2px 5px rgba(255,214,122,0.55))"
              : "drop-shadow(0 2px 3px rgba(0,0,0,0.85))",
          }}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="2" x2="0" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={drs ? "#FFF0B8" : "#F3DCAA"} />
              <stop offset="45%" stopColor="#C6A46A" />
              <stop offset="100%" stopColor="#6D532B" />
            </linearGradient>
            <radialGradient id={tireId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2A2C32" />
              <stop offset="68%" stopColor="#121317" />
              <stop offset="100%" stopColor="#07080A" />
            </radialGradient>
          </defs>

          {/* Grounded shadow under floor */}
          <ellipse cx="33" cy="14.9" rx="28" ry="1.0" fill="rgba(0,0,0,0.55)" />

          {/* Rear DRS wing & endplate */}
          <path d="M2.6 3.0L9.2 3.4L8.6 9.9H5.8L6.2 5.4L2.6 4.8V3.0Z" fill={`url(#${gradId})`} />
          <path d="M2.4 3.0H9.4" stroke="#FFF1CC" strokeWidth="0.6" strokeLinecap="round" />

          {/* Carbon underfloor plank */}
          <path d="M8.5 11.4H54.5L56 12.1H8.5V11.4Z" fill="#1D1F25" />

          {/* Sculpted engine cover, shark fin, sidepod & long low nose */}
          <path
            d="M8.2 9.6L10.8 6.9L19.5 6.0L24.5 3.8H29.4L33.2 5.6L38.0 6.8L54.0 8.5L61.2 9.9L62.0 10.9L57.5 11.4H8.2V9.6Z"
            fill={`url(#${gradId})`}
          />

          {/* Subtle dark aero sidepod intake shadow */}
          <path d="M22.8 7.5L35.2 7.2L34.4 9.5L21.5 9.8L22.8 7.5Z" fill="#15171C" fillOpacity="0.65" />

          {/* Top specular paint highlight ridge */}
          <path
            d="M11.6 7.0L24.2 4.3H28.8L33.2 6.0L53.8 8.8L60.2 10.0"
            stroke="#FFF4D2"
            strokeWidth="0.5"
            strokeOpacity="0.65"
            fill="none"
          />

          {/* Airbox intake & T-cam */}
          <rect x="25.6" y="2.8" width="2.2" height="1.2" rx="0.3" fill="#C6A46A" />

          {/* Halo titanium cockpit hoop */}
          <path
            d="M31.6 6.8C33.4 4.8 36.8 4.8 38.8 6.9"
            stroke="#E7CFA0"
            strokeWidth="0.95"
            strokeLinecap="round"
            fill="none"
          />
          {/* Driver helmet visor */}
          <circle cx="34.2" cy="6.4" r="1.45" fill="#17191F" stroke="#C6A46A" strokeWidth="0.4" />
          <path d="M34.6 6.0L35.5 6.3L35.2 6.8L34.3 6.5Z" fill="#FFE08A" />

          {/* Multi-element front wing & endplate */}
          <path d="M56.2 10.5H64.2L65.0 11.9H56.0L56.2 10.5Z" fill={`url(#${gradId})`} />
          <path d="M57.5 10.2H63.5" stroke="#FFF1CC" strokeWidth="0.45" />

          {/* Pulsing FIA rear rain light */}
          <circle
            cx="5.4"
            cy="9.2"
            r={drs ? 1.45 : 1.0}
            fill={drs ? "#FFE08A" : "#FF3434"}
            style={{
              animation: reducedMotion ? undefined : `f1RainBlink ${drs ? "0.28s" : "0.65s"} infinite`,
              filter: drs ? "drop-shadow(0 0 4px #FFE08A)" : "drop-shadow(0 0 2.5px #FF2222)",
            }}
          />

          {/* Rear slick wheel + spinning rim spokes */}
          <g transform="translate(13.8, 11.6)">
            <circle r="3.6" fill={`url(#${tireId})`} stroke="#C6A46A" strokeWidth="0.65" />
            <g
              style={{
                animation: reducedMotion
                  ? undefined
                  : `f1WheelSpin ${drs ? "0.18s" : "0.42s"} linear infinite`,
              }}
            >
              <line x1="-2.1" y1="0" x2="2.1" y2="0" stroke="#C6A46A" strokeWidth="0.45" />
              <line x1="0" y1="-2.1" x2="0" y2="2.1" stroke="#C6A46A" strokeWidth="0.45" />
            </g>
            <circle r="0.85" fill={drs ? "#FFE08A" : "#C6A46A"} />
          </g>

          {/* Front slick wheel + spinning rim spokes */}
          <g transform="translate(50.2, 11.8)">
            <circle r="3.35" fill={`url(#${tireId})`} stroke="#C6A46A" strokeWidth="0.65" />
            <g
              style={{
                animation: reducedMotion
                  ? undefined
                  : `f1WheelSpin ${drs ? "0.16s" : "0.39s"} linear infinite`,
              }}
            >
              <line x1="-1.9" y1="0" x2="1.9" y2="0" stroke="#C6A46A" strokeWidth="0.45" />
              <line x1="0" y1="-1.9" x2="0" y2="1.9" stroke="#C6A46A" strokeWidth="0.45" />
            </g>
            <circle r="0.8" fill={drs ? "#FFE08A" : "#C6A46A"} />
          </g>
        </svg>
      </div>
    </div>
  );
}
