import React from 'react';

/**
 * Minimal starry backdrop from the Stitch design system.
 * Fixed across the entire viewport so every view (landing page, auth modal,
 * idle/searching/chat screens) shares the same atmospheric night sky.
 */
export const StarryBackdrop: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1280 1600"
        preserveAspectRatio="xMidYMid slice"
      >
        <g fill="#ffffff">
          <circle cx="92" cy="118" r="1.2" opacity="0.48" />
          <circle cx="245" cy="64" r="1" opacity="0.38" />
          <circle cx="410" cy="182" r="1.5" opacity="0.45" />
          <circle cx="580" cy="95" r="1" opacity="0.42" />
          <circle cx="760" cy="140" r="1.2" opacity="0.4" />
          <circle cx="940" cy="72" r="1.5" opacity="0.52" />
          <circle cx="1140" cy="155" r="1" opacity="0.44" />
          <circle cx="1220" cy="240" r="1.2" opacity="0.38" />
          <circle cx="54" cy="340" r="1" opacity="0.42" />
          <circle cx="318" cy="410" r="1.2" opacity="0.38" />
          <circle cx="635" cy="310" r="1.5" opacity="0.46" />
          <circle cx="885" cy="390" r="1" opacity="0.4" />
          <circle cx="1095" cy="460" r="1.2" opacity="0.48" />
          <circle cx="168" cy="590" r="1.5" opacity="0.42" />
          <circle cx="490" cy="640" r="1" opacity="0.38" />
          <circle cx="790" cy="570" r="1.2" opacity="0.44" />
          <circle cx="1185" cy="680" r="1.5" opacity="0.48" />
          <circle cx="85" cy="830" r="1.2" opacity="0.45" />
          <circle cx="375" cy="890" r="1" opacity="0.38" />
          <circle cx="670" cy="810" r="1.5" opacity="0.42" />
          <circle cx="980" cy="920" r="1" opacity="0.4" />
          <circle cx="1210" cy="860" r="1.2" opacity="0.46" />
          <circle cx="210" cy="1120" r="1" opacity="0.42" />
          <circle cx="540" cy="1060" r="1.5" opacity="0.4" />
          <circle cx="845" cy="1180" r="1.2" opacity="0.48" />
          <circle cx="1120" cy="1090" r="1" opacity="0.38" />
          <circle cx="120" cy="1360" r="1.5" opacity="0.45" />
          <circle cx="445" cy="1420" r="1" opacity="0.4" />
          <circle cx="730" cy="1340" r="1.2" opacity="0.44" />
          <circle cx="1040" cy="1460" r="1.5" opacity="0.48" />
        </g>
        <g fill="#1ed760">
          <circle cx="330" cy="245" r="1.5" opacity="0.55" />
          <circle cx="1020" cy="285" r="1.5" opacity="0.5" />
          <circle cx="615" cy="720" r="1.5" opacity="0.45" />
          <circle cx="265" cy="1260" r="1.5" opacity="0.5" />
        </g>
      </svg>
    </div>
  );
};
