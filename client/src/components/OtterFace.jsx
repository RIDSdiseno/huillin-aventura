// Cara del huillín (se usa en el asistente y en el huillín que se asoma).
export default function OtterFace() {
  return (
    <svg viewBox="0 0 200 190" width="100%" height="100%">
      <defs>
        <radialGradient id="ofr" cx=".5" cy=".3" r=".8">
          <stop offset="0" stopColor="#b8814f" />
          <stop offset=".6" stopColor="#a46b3e" />
          <stop offset="1" stopColor="#8d5a33" />
        </radialGradient>
        <linearGradient id="ons" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b4b47" />
          <stop offset=".5" stopColor="#2e2421" />
          <stop offset="1" stopColor="#3d322f" />
        </linearGradient>
        <radialGradient id="oir" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#9a948c" />
          <stop offset="1" stopColor="#4a443e" />
        </radialGradient>
      </defs>
      <ellipse cx="18" cy="84" rx="11" ry="13" fill="#8a5631" />
      <ellipse cx="20" cy="86" rx="5" ry="6.5" fill="#5e3a22" opacity=".8" />
      <ellipse cx="182" cy="84" rx="11" ry="13" fill="#8a5631" />
      <ellipse cx="180" cy="86" rx="5" ry="6.5" fill="#5e3a22" opacity=".8" />
      <path d="M100 24 C 150 24 182 50 184 88 C 186 114 176 132 166 150 L 164 190 L 36 190 L 34 150 C 24 132 14 114 16 88 C 18 50 50 24 100 24 Z" fill="url(#ofr)" />
      <path d="M58 44 C 76 30 124 30 142 44 C 128 40 72 40 58 44 Z" fill="#c69062" opacity=".5" />
      <ellipse cx="100" cy="60" rx="46" ry="24" fill="#b47c4b" opacity=".45" />
      <path d="M58 80 Q 72 70 86 78" stroke="#d8b08a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
      <path d="M114 78 Q 128 70 142 80" stroke="#d8b08a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
      <ellipse cx="100" cy="124" rx="46" ry="28" fill="#bb8b60" opacity=".85" />
      <ellipse cx="100" cy="146" rx="26" ry="13" fill="#c49a71" />
      <path d="M100 117 V 126" stroke="#6b4428" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M82 127 Q 100 152 118 127 Q 100 135 82 127 Z" fill="#7a2f2a" stroke="#4a2c1a" strokeWidth="2" strokeLinejoin="round" />
      <path d="M90 137 Q 100 146 110 137 Q 100 140 90 137 Z" fill="#e57f86" />
      <ellipse cx="52" cy="112" rx="10" ry="6" fill="#e88b7c" opacity=".45" />
      <ellipse cx="148" cy="112" rx="10" ry="6" fill="#e88b7c" opacity=".45" />
      <g className="peek-eyes">
        <ellipse cx="72" cy="88" rx="8.5" ry="8" fill="#e2c4a8" />
        <circle cx="72" cy="88" r="6.6" fill="url(#oir)" />
        <circle cx="72" cy="88" r="3.6" fill="#141010" />
        <circle cx="74.4" cy="85.8" r="1.8" fill="#fff" />
        <ellipse cx="128" cy="88" rx="8.5" ry="8" fill="#e2c4a8" />
        <circle cx="128" cy="88" r="6.6" fill="url(#oir)" />
        <circle cx="128" cy="88" r="3.6" fill="#141010" />
        <circle cx="130.4" cy="85.8" r="1.8" fill="#fff" />
      </g>
      <path d="M80 104 C 82 94 118 94 120 104 C 122 112 114 118 106 117 C 103 117 101 119 100 119 C 99 119 97 117 94 117 C 86 118 78 112 80 104 Z" fill="url(#ons)" />
      <ellipse cx="90" cy="110" rx="4.4" ry="2.6" fill="#120d0c" transform="rotate(22 90 110)" />
      <ellipse cx="110" cy="110" rx="4.4" ry="2.6" fill="#120d0c" transform="rotate(-22 110 110)" />
      <ellipse cx="96" cy="99" rx="9" ry="2.6" fill="#fff" opacity=".16" />
      <g stroke="#f7f1e8" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".88">
        <path d="M80 122 Q 46 108 14 104" />
        <path d="M120 122 Q 154 108 186 104" />
        <path d="M80 126 Q 42 122 8 124" />
        <path d="M120 126 Q 158 122 192 124" />
        <path d="M80 130 Q 44 136 10 146" />
        <path d="M120 130 Q 156 136 190 146" />
        <path d="M82 134 Q 50 150 20 166" />
        <path d="M118 134 Q 150 150 180 166" />
        <path d="M84 138 Q 60 160 36 180" />
        <path d="M116 138 Q 140 160 164 180" />
        <path d="M86 140 Q 70 166 56 186" />
        <path d="M114 140 Q 130 166 144 186" />
        <path d="M88 128 Q 56 104 30 90" />
        <path d="M112 128 Q 144 104 170 90" />
        <path d="M86 30 Q 84 16 78 6" />
        <path d="M96 28 Q 98 14 100 2" />
        <path d="M110 30 Q 116 16 124 8" />
        <path d="M70 66 Q 58 56 46 52" />
        <path d="M130 66 Q 142 56 154 52" />
        <path d="M74 70 Q 64 64 52 62" />
        <path d="M126 70 Q 136 64 148 62" />
      </g>
    </svg>
  );
}
