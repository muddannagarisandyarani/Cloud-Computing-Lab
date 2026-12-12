import React from "react";

export function CloudHeroIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: "100%", height: "auto", maxWidth: "380px" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cloudGrad1" x1="60" y1="30" x2="360" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="nodeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="rackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F2F5C" />
          <stop offset="100%" stopColor="#061529" />
        </linearGradient>
      </defs>

      {/* Orbit Rings */}
      <ellipse
        cx="210"
        cy="135"
        rx="178"
        ry="74"
        stroke="#38BDF8"
        strokeOpacity="0.24"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />
      <ellipse
        cx="210"
        cy="135"
        rx="132"
        ry="54"
        stroke="#BAE6FD"
        strokeOpacity="0.2"
        strokeWidth="1.2"
      />

      {/* Connector Lines */}
      <path d="M130 148 L92 196" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
      <path d="M210 156 L210 202" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
      <path d="M292 148 L330 196" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />

      {/* Main Cloud Shape */}
      <g className="animate-float">
        <path
          d="M126 154H298C323.405 154 344 133.405 344 108C344 84.33 326.135 64.832 303.116 62.275C295.487 36.174 271.364 17 242.5 17C215.276 17 192.238 33.987 183.076 57.99C176.827 54.801 169.749 53 162.25 53C137.259 53 117 73.259 117 98.25C117 100.386 117.148 102.487 117.434 104.544C97.813 108.532 83 125.925 83 146.75C83 150.858 86.3 154 90.35 154H126Z"
          fill="url(#cloudGrad1)"
        />
        {/* Inner Cloud Details */}
        <rect x="165" y="74" width="90" height="54" rx="12" fill="url(#rackGrad)" />
        <rect x="177" y="86" width="66" height="9" rx="4.5" fill="#38BDF8" fillOpacity="0.85" />
        <rect x="177" y="101" width="48" height="9" rx="4.5" fill="#7DD3FC" fillOpacity="0.65" />
        <circle cx="236" cy="105.5" r="4.5" fill="#34D399" />
        <circle cx="236" cy="90.5" r="4.5" fill="#38BDF8" />
      </g>

      {/* Bottom Cloud Nodes */}
      <g className="animate-float-reverse">
        <rect x="54" y="192" width="76" height="44" rx="12" fill="#0F2F5C" stroke="#38BDF8" strokeWidth="1.5" />
        <circle cx="74" cy="214" r="7" fill="url(#nodeGrad)" />
        <rect x="88" y="208" width="30" height="5" rx="2.5" fill="#BAE6FD" />
        <rect x="88" y="217" width="20" height="4" rx="2" fill="#38BDF8" fillOpacity="0.6" />

        <rect x="172" y="198" width="76" height="44" rx="12" fill="#0F2F5C" stroke="#38BDF8" strokeWidth="1.5" />
        <circle cx="192" cy="220" r="7" fill="#34D399" />
        <rect x="206" y="214" width="30" height="5" rx="2.5" fill="#BAE6FD" />
        <rect x="206" y="223" width="22" height="4" rx="2" fill="#38BDF8" fillOpacity="0.6" />

        <rect x="292" y="192" width="76" height="44" rx="12" fill="#0F2F5C" stroke="#38BDF8" strokeWidth="1.5" />
        <circle cx="312" cy="214" r="7" fill="url(#nodeGrad)" />
        <rect x="326" y="208" width="30" height="5" rx="2.5" fill="#BAE6FD" />
        <rect x="326" y="217" width="18" height="4" rx="2" fill="#38BDF8" fillOpacity="0.6" />
      </g>

      {/* Floating Spark Nodes */}
      <circle cx="52" cy="84" r="6" fill="#38BDF8" fillOpacity="0.65" />
      <circle cx="372" cy="76" r="8" fill="#BAE6FD" fillOpacity="0.45" />
      <circle cx="356" cy="144" r="4" fill="#34D399" fillOpacity="0.85" />
    </svg>
  );
}

export function ProfileCloudBackdrop() {
  return (
    <svg
      viewBox="0 0 900 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        pointerEvents: "none",
      }}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <circle cx="770" cy="48" r="110" fill="#38BDF8" fillOpacity="0.13" />
      <circle cx="670" cy="155" r="72" fill="#BAE6FD" fillOpacity="0.1" />
      <path
        d="M570 175H830C858 175 880 153 880 125C880 99 860 78 834 75C824 44 796 22 762 22C730 22 702 42 691 70C683 66 674 64 665 64C636 64 612 88 612 117C612 120 612.3 122 612.8 125C588 130 570 150 570 175Z"
        fill="#FFFFFF"
        fillOpacity="0.08"
      />
      <path
        d="M60 190L190 120L320 160L470 85L610 135"
        stroke="#7DD3FC"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="5 5"
      />
      <circle cx="190" cy="120" r="4" fill="#38BDF8" fillOpacity="0.55" />
      <circle cx="320" cy="160" r="4" fill="#BAE6FD" fillOpacity="0.5" />
      <circle cx="470" cy="85" r="5" fill="#38BDF8" fillOpacity="0.6" />
    </svg>
  );
}

export function EmptyCloudIllustration() {
  return (
    <svg
      width="128"
      height="98"
      viewBox="0 0 128 98"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="64" cy="49" r="44" fill="#E0F2FE" />
      <path
        d="M36 66H94C103.389 66 111 58.389 111 49C111 40.25 104.39 33.04 95.88 32.09C93.06 22.44 84.14 15.35 73.47 15.35C63.4 15.35 54.88 21.63 51.5 30.5C49.19 29.32 46.57 28.66 43.8 28.66C34.56 28.66 27.07 36.15 27.07 45.39C27.07 46.18 27.13 46.96 27.23 47.72C19.98 49.19 14.5 55.62 14.5 63.32C14.5 64.84 15.72 66 17.22 66H36Z"
        fill="#FFFFFF"
        stroke="#38BDF8"
        strokeWidth="2.5"
      />
      <path d="M54 49H74M64 39V59" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
