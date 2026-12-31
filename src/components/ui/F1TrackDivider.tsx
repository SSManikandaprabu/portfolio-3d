import { useState } from "react";

interface F1TrackDividerProps {
  index: number;
  reducedMotion: boolean;
}

/**
 * Sleek minimal antique-gold F1 side-profile silhouette streaking quietly
 * across the hairline divider between flagship projects with a fading
 * telemetry speed-trail. Click or hover for a quick DRS burst.
 */
export function F1TrackDivider({ index, reducedMotion }: F1TrackDividerProps) {
  const [drs, setDrs] = useState(false);

  // Stagger duration & phase so dividers never race in robotic lockstep
  const durationSec = drs ? 3.2 : 9.5 + (index % 3) * 2.2;
  const delaySec = -(index * 2.7);
  const reverse = index % 2 === 1;

  return (
    <div
      onMouseEnter={() => setDrs(true)}
      onMouseLeave={() => setDrs(false)}
      onClick={() => {
        setDrs(true);
        window.setTimeout(() => setDrs(false), 1800);
      }}
      title="Hover or click for DRS boost"
      className="group relative h-8 w-full cursor-pointer overflow-hidden"
    >
      {/* Crisp base hairline track */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[18px] h-px bg-white/10"
      />
      <style>{`
        @keyframes f1SweepRight {
          0% { transform: translateX(-180px); opacity: 0; }
          6% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateX(calc(100vw + 180px)); opacity: 0; }
        }
        @keyframes f1SweepLeft {
          0% { transform: translateX(calc(100vw + 180px)) scaleX(-1); opacity: 0; }
          6% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateX(-180px) scaleX(-1); opacity: 0; }
        }
      `}</style>

      {/* Subtle gold track sheen on hover */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-[18px] h-px transition-opacity duration-300 ${
          drs ? "opacity-80" : "opacity-0 group-hover:opacity-60"
        }`}
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(198,164,106,0.75) 50%, transparent 100%)",
        }}
      />

      {/* Racing F1 car + fading telemetry speed trail riding cleanly on top of the track */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[8px] flex items-end"
        style={
          reducedMotion
            ? { left: "12%", opacity: 0.7 }
            : {
                animation: `${reverse ? "f1SweepLeft" : "f1SweepRight"} ${durationSec}s linear ${delaySec}s infinite`,
              }
        }
      >
        {/* Fading luminous gold speed trail */}
        <span
          className="mb-[2px] h-[1.5px] transition-all duration-300"
          style={{
            width: drs ? "150px" : "86px",
            marginRight: "-3px",
            background: drs
              ? "linear-gradient(90deg, transparent 0%, rgba(255,214,122,0.22) 55%, rgba(255,228,150,0.95) 100%)"
              : "linear-gradient(90deg, transparent 0%, rgba(198,164,106,0.14) 55%, rgba(198,164,106,0.82) 100%)",
            boxShadow: drs ? "0 0 10px rgba(255,214,122,0.7)" : "0 0 5px rgba(198,164,106,0.35)",
          }}
        />

        {/* Minimal sleek F1 side-profile silhouette */}
        <svg
          width="42"
          height="12"
          viewBox="0 0 42 12"
          fill="none"
          className="shrink-0"
          style={{
            filter: drs
              ? "drop-shadow(0 0 6px rgba(255,214,122,0.9))"
              : "drop-shadow(0 0 3px rgba(198,164,106,0.55))",
          }}
        >
          {/* Rear wing */}
          <path d="M2 2.4H6.2V7.2H4.2V4.1H2V2.4Z" fill="#C6A46A" />
          {/* Main chassis + engine cover + nose cone */}
          <path
            d="M5.5 7.2H11.5L15.8 3.6H21.2L24.5 5.4L34.5 6.4L39.6 7.4L40.4 8.2H37.8L37 7.6H5.5V7.2Z"
            fill={drs ? "#FFE08A" : "#E6C98B"}
          />
          {/* Halo cockpit cutout */}
          <path
            d="M20.2 5.3C21.4 4.1 23.6 4.1 25.1 5.3"
            stroke="#C6A46A"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          {/* Front wing */}
          <path d="M36.5 8.1H41.2V8.9H36.5V8.1Z" fill="#C6A46A" />
          {/* Rear wheel */}
          <circle cx="9.6" cy="8.2" r="2.6" fill="#08090B" stroke="#C6A46A" strokeWidth="1.0" />
          <circle cx="9.6" cy="8.2" r="0.8" fill={drs ? "#FFE08A" : "#C6A46A"} />
          {/* Front wheel */}
          <circle cx="32.2" cy="8.3" r="2.4" fill="#08090B" stroke="#C6A46A" strokeWidth="1.0" />
          <circle cx="32.2" cy="8.3" r="0.75" fill={drs ? "#FFE08A" : "#C6A46A"} />
        </svg>
      </div>
    </div>
  );
}
