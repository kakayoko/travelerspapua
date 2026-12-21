interface ArchipelagoRouteSvgProps {
  variant: 'misool' | 'kabui';
}

export function ArchipelagoRouteSvg({ variant }: ArchipelagoRouteSvgProps) {
  if (variant === 'misool') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#062844] via-[#0b4768] to-[#0f6b49]">
        <svg
          viewBox="0 0 420 220"
          className="h-full w-full"
          role="img"
          aria-label="Misool South boat route map"
        >
          {/* Subtle bathymetry rings */}
          <ellipse cx="145" cy="118" rx="125" ry="72" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <ellipse cx="290" cy="105" rx="95" ry="60" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />

          {/* Grid meridian hairlines */}
          <line x1="0" y1="70" x2="420" y2="70" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
          <line x1="0" y1="150" x2="420" y2="150" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
          <line x1="140" y1="0" x2="140" y2="220" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
          <line x1="280" y1="0" x2="280" y2="220" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />

          {/* Stylized tropical island masses */}
          <path
            d="M42,108 C65,78 122,74 156,96 C178,112 162,144 128,148 C84,154 32,136 42,108 Z"
            fill="#1c9c6d"
            fillOpacity="0.45"
            stroke="#5eead4"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path
            d="M206,76 C224,62 248,68 242,88 C236,104 202,98 206,76 Z"
            fill="#1c9c6d"
            fillOpacity="0.55"
            stroke="#5eead4"
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />
          <path
            d="M276,122 C302,102 358,108 366,136 C372,158 326,166 292,154 C272,146 262,134 276,122 Z"
            fill="#1c9c6d"
            fillOpacity="0.5"
            stroke="#5eead4"
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
          <circle cx="332" cy="78" r="14" fill="#1c9c6d" fillOpacity="0.45" stroke="#5eead4" strokeOpacity="0.4" />

          {/* Boat expedition route */}
          <path
            d="M84,168 Q128,154 166,120 T246,96 T332,78 Q352,104 324,132"
            fill="none"
            stroke="#a7f3d0"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />

          {/* Waypoints */}
          <circle cx="84" cy="168" r="4.5" fill="#ffffff" />
          <text x="94" y="182" fill="#e2f7f4" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Yellu
          </text>

          <circle cx="222" cy="94" r="4.5" fill="#6ee7b7" />
          <text x="196" y="58" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Dafalen Peak
          </text>

          <circle cx="332" cy="78" r="4.5" fill="#6ee7b7" />
          <text x="298" y="52" fill="#e2f7f4" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Balbulol
          </text>

          <circle cx="324" cy="132" r="4.5" fill="#ffffff" />
          <text x="288" y="182" fill="#e2f7f4" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Yapap Lagoon
          </text>

          {/* Coordinates */}
          <text x="22" y="28" fill="rgba(255,255,255,0.58)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            01°52&apos;S · 130°07&apos;E
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0f5e47] via-[#0c6c6c] to-[#0a3f68]">
      <svg
        viewBox="0 0 420 220"
        className="h-full w-full"
        role="img"
        aria-label="Kabui Bay and Kri Island boat route map"
      >
        {/* Subtle sea contour arcs */}
        <circle cx="195" cy="112" r="88" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
        <circle cx="195" cy="112" r="142" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

        <line x1="0" y1="110" x2="420" y2="110" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
        <line x1="210" y1="0" x2="210" y2="220" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />

        {/* Waigeo & Gam silhouettes */}
        <path
          d="M28,44 C92,26 168,40 198,68 C218,86 184,104 140,94 C90,82 40,86 28,44 Z"
          fill="#6ee7b7"
          fillOpacity="0.28"
          stroke="#a7f3d0"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />
        <path
          d="M242,102 C276,82 346,84 374,116 C392,138 342,162 292,148 C258,138 226,118 242,102 Z"
          fill="#6ee7b7"
          fillOpacity="0.32"
          stroke="#a7f3d0"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />
        <path
          d="M114,148 C144,132 188,144 184,166 C180,186 132,188 112,172 C102,164 102,154 114,148 Z"
          fill="#6ee7b7"
          fillOpacity="0.35"
          stroke="#a7f3d0"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Route curve */}
        <path
          d="M72,182 Q122,126 164,110 T268,128 Q312,134 338,108"
          fill="none"
          stroke="#e6fffa"
          strokeWidth="2.2"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        <circle cx="72" cy="182" r="4.5" fill="#ffffff" />
        <text x="84" y="192" fill="#e6fffa" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Waisai
        </text>

        <circle cx="164" cy="110" r="4.5" fill="#99f6e4" />
        <text x="128" y="96" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Kabui Bay
        </text>

        <circle cx="268" cy="128" r="4.5" fill="#99f6e4" />
        <text x="234" y="168" fill="#e6fffa" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Friwen Wall
        </text>

        <circle cx="338" cy="108" r="4.5" fill="#ffffff" />
        <text x="304" y="76" fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Pulau Kri
        </text>

        <text x="22" y="28" fill="rgba(255,255,255,0.62)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          00°33&apos;S · 130°41&apos;E
        </text>
      </svg>
    </div>
  );
}
