// Generator avatar SVG inline (perempuan & laki-laki)
export function makeAvatarSVG(gender, mood = 'happy') {
        const isGirl = gender === 'girl';

        if (isGirl) {
            // Karakter Perempuan: Rambut cokelat bergelombang kuncir dua + pita pink lembut,
            // mata besar berbinar + bulu mata lentik, baju biru keabu-abuan berlengan puff + kerah putih & pita,
            // tangan terlipat sopan di depan, rok lipit gelap, kaus kaki putih & sepatu abu-abu
            let eyes = `
                <!-- Mata Kiri -->
                <ellipse cx="68" cy="88" rx="11.5" ry="12.5" fill="#ffffff" stroke="#42281c" stroke-width="1.4"/>
                <ellipse cx="69" cy="88.5" rx="9.2" ry="10.4" fill="url(#gEye)"/>
                <ellipse cx="69" cy="93.5" rx="6.2" ry="3.6" fill="#6b422e" opacity="0.72"/>
                <circle cx="72.4" cy="84.2" r="3.4" fill="#ffffff"/>
                <circle cx="65.2" cy="92.8" r="1.6" fill="#ffffff"/>
                <path d="M55 83 Q68 72 80 82" stroke="#2d1a12" stroke-width="2.6" fill="none" stroke-linecap="round"/>
                <path d="M54 83 L57.5 85.5 M53.5 87.5 L57 88.5" stroke="#2d1a12" stroke-width="1.9" stroke-linecap="round"/>

                <!-- Mata Kanan -->
                <ellipse cx="112" cy="88" rx="11.5" ry="12.5" fill="#ffffff" stroke="#42281c" stroke-width="1.4"/>
                <ellipse cx="111" cy="88.5" rx="9.2" ry="10.4" fill="url(#gEye)"/>
                <ellipse cx="111" cy="93.5" rx="6.2" ry="3.6" fill="#6b422e" opacity="0.72"/>
                <circle cx="114.4" cy="84.2" r="3.4" fill="#ffffff"/>
                <circle cx="107.2" cy="92.8" r="1.6" fill="#ffffff"/>
                <path d="M100 82 Q112 72 125 83" stroke="#2d1a12" stroke-width="2.6" fill="none" stroke-linecap="round"/>
                <path d="M126 83 L122.5 85.5 M126.5 87.5 L123 88.5" stroke="#2d1a12" stroke-width="1.9" stroke-linecap="round"/>
            `;
            let brows = `
                <path d="M59 71 Q68 67 77 71" stroke="#4a2c1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
                <path d="M103 71 Q112 67 121 71" stroke="#4a2c1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            `;
            let mouth = `<path d="M84 106 Q90 112 96 106" stroke="#7d4a3a" stroke-width="2.1" fill="none" stroke-linecap="round"/>`;
            let extra = '';

            if (mood === 'sad') {
                eyes = `
                    <path d="M58 89 Q68 83 78 89" stroke="#2d1a12" stroke-width="3" fill="none" stroke-linecap="round"/>
                    <path d="M102 89 Q112 83 122 89" stroke="#2d1a12" stroke-width="3" fill="none" stroke-linecap="round"/>
                `;
                brows = `
                    <path d="M59 74 Q68 70 77 69" stroke="#4a2c1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
                    <path d="M103 69 Q112 70 121 74" stroke="#4a2c1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
                `;
                mouth = `<path d="M84 110 Q90 104 96 110" stroke="#7d4a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
                extra = `<path d="M61 95 Q58 103 62 105 Q66 103 63 95 Z" fill="#74b9ff"/>`;
            } else if (mood === 'confused') {
                brows = `
                    <path d="M59 72 Q68 68 77 71" stroke="#4a2c1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
                    <path d="M103 67 Q112 63 121 68" stroke="#4a2c1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
                `;
                mouth = `<path d="M83 108 Q86.5 105 90 108 Q93.5 111 97 108" stroke="#7d4a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
                extra = `<text x="142" y="46" font-size="24" font-weight="900" fill="#e67e22">?</text>`;
            } else if (mood === 'ecstatic') {
                eyes = `
                    <path d="M58 89 Q68 78 78 89" stroke="#2d1a12" stroke-width="3.2" fill="none" stroke-linecap="round"/>
                    <path d="M102 89 Q112 78 122 89" stroke="#2d1a12" stroke-width="3.2" fill="none" stroke-linecap="round"/>
                `;
                mouth = `<path d="M81 104 Q90 116 99 104 Z" fill="#e87a7a" stroke="#7d4a3a" stroke-width="1.9"/>`;
                extra = `<text x="140" y="40" font-size="20">⭐</text><text x="20" y="44" font-size="18">✨</text>`;
            }

            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220">
                <defs>
                    <linearGradient id="gHair" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#7c523c"/>
                        <stop offset="100%" stop-color="#583625"/>
                    </linearGradient>
                    <linearGradient id="gEye" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#1f120d"/>
                        <stop offset="100%" stop-color="#3f2419"/>
                    </linearGradient>
                    <linearGradient id="gBlouse" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#8797af"/>
                        <stop offset="100%" stop-color="#6e7e96"/>
                    </linearGradient>
                    <radialGradient id="gBlush" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stop-color="#f09080" stop-opacity="0.72"/>
                        <stop offset="100%" stop-color="#f09080" stop-opacity="0"/>
                    </radialGradient>
                </defs>

                <!-- Kuncir dua bergelombang kiri & kanan -->
                <path d="M51 51 C24 24, 5 48, 20 72 C10 79, 16 90, 32 87 C41 85, 49 71, 53 60 Z" fill="url(#gHair)" stroke="#42281c" stroke-width="2"/>
                <path d="M129 51 C156 24, 175 48, 160 72 C170 79, 164 90, 148 87 C139 85, 131 71, 127 60 Z" fill="url(#gHair)" stroke="#42281c" stroke-width="2"/>

                <!-- Rambut panjang bergelombang di belakang bahu -->
                <path d="M41 68 C22 82, 13 108, 20 132 C24 143, 19 156, 32 158 C41 160, 48 151, 55 156 C67 162, 113 162, 125 156 C132 151, 139 160, 148 158 C161 156, 156 143, 160 132 C167 108, 158 82, 139 68 Z" fill="url(#gHair)" stroke="#42281c" stroke-width="2"/>
                <path d="M29 98 Q23 122 33 147 M151 98 Q157 122 147 147" stroke="#996b51" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.65"/>

                <!-- Pita merah muda pastel di kuncir dua -->
                <g fill="#eca3ae" stroke="#9c5561" stroke-width="1.5" stroke-linejoin="round">
                    <ellipse cx="48" cy="45" rx="6.5" ry="10" transform="rotate(-34 48 45)"/>
                    <ellipse cx="37" cy="67" rx="6.5" ry="11" transform="rotate(24 37 67)"/>
                    <path d="M43 59 L34 78 M46 59 L49 77" stroke="#9c5561" stroke-width="1.6" stroke-linecap="round"/>
                    <circle cx="44" cy="56" r="4.8"/>

                    <ellipse cx="132" cy="45" rx="6.5" ry="10" transform="rotate(34 132 45)"/>
                    <ellipse cx="143" cy="67" rx="6.5" ry="11" transform="rotate(-24 143 67)"/>
                    <path d="M137 59 L146 78 M134 59 L131 77" stroke="#9c5561" stroke-width="1.6" stroke-linecap="round"/>
                    <circle cx="136" cy="56" r="4.8"/>
                </g>

                <!-- Kaki, kaus kaki putih & sepatu Mary Jane abu-abu -->
                <rect x="73" y="175" width="12.5" height="24" rx="4" fill="#fee8db" stroke="#ad806b" stroke-width="1.5"/>
                <rect x="94.5" y="175" width="12.5" height="24" rx="4" fill="#fee8db" stroke="#ad806b" stroke-width="1.5"/>
                <rect x="73" y="191" width="12.5" height="10" fill="#ffffff" stroke="#8a7c76" stroke-width="1.4"/>
                <rect x="94.5" y="191" width="12.5" height="10" fill="#ffffff" stroke="#8a7c76" stroke-width="1.4"/>
                <ellipse cx="79" cy="206" rx="9.8" ry="8" fill="#7c8087" stroke="#3f434a" stroke-width="1.8"/>
                <ellipse cx="101" cy="206" rx="9.8" ry="8" fill="#7c8087" stroke="#3f434a" stroke-width="1.8"/>
                <ellipse cx="79" cy="203" rx="4.8" ry="2.5" fill="#ffffff"/>
                <ellipse cx="101" cy="203" rx="4.8" ry="2.5" fill="#ffffff"/>

                <!-- Rok lipit gelap mengembang -->
                <path d="M70 152 L110 152 L124 182 Q108 187 90 186 Q72 187 56 182 Z" fill="#464e5e" stroke="#262b36" stroke-width="2"/>
                <path d="M77 154 L71 184 M90 154 L90 186 M103 154 L109 184" stroke="#262b36" stroke-width="1.6" stroke-linecap="round"/>

                <!-- Baju biru keabu-abuan lengan puff -->
                <path d="M66 124 L114 124 L116 155 L64 155 Z" fill="url(#gBlouse)" stroke="#3f4a5c" stroke-width="2"/>
                <ellipse cx="63" cy="135" rx="10" ry="13.5" fill="url(#gBlouse)" stroke="#3f4a5c" stroke-width="2"/>
                <ellipse cx="117" cy="135" rx="10" ry="13.5" fill="url(#gBlouse)" stroke="#3f4a5c" stroke-width="2"/>

                <!-- Kerah putih & pita kecil di dada -->
                <polygon points="80,123 90,132 75,134" fill="#ffffff" stroke="#4a5568" stroke-width="1.4" stroke-linejoin="round"/>
                <polygon points="100,123 90,132 105,134" fill="#ffffff" stroke="#4a5568" stroke-width="1.4" stroke-linejoin="round"/>
                <path d="M90 132 L81 142 M90 132 L99 142 M90 132 L82 135 L86 129 Z M90 132 L98 135 L94 129 Z" fill="#63738c" stroke="#3f4a5c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>

                <!-- Lengan & tangan terlipat sopan di depan -->
                <path d="M59 142 Q62 161 86 162 Q94 162 94 156 Q78 153 73 141 Z" fill="#fee8db" stroke="#b5836d" stroke-width="1.6"/>
                <path d="M121 142 Q118 161 94 162 Q86 162 86 156 Q102 153 107 141 Z" fill="#fee8db" stroke="#b5836d" stroke-width="1.6"/>

                <!-- Leher -->
                <rect x="85" y="114" width="10" height="12" rx="4" fill="#f3cbb6"/>

                <!-- Telinga -->
                <circle cx="46" cy="91" r="9" fill="#fee8db" stroke="#b5836d" stroke-width="1.7"/>
                <circle cx="134" cy="91" r="9" fill="#fee8db" stroke="#b5836d" stroke-width="1.7"/>

                <!-- Kepala / Wajah -->
                <ellipse cx="90" cy="82" rx="44" ry="42" fill="#fee8db" stroke="#b5836d" stroke-width="1.9"/>

                <!-- Pipi merona -->
                <ellipse cx="62" cy="101" rx="13" ry="8" fill="url(#gBlush)"/>
                <ellipse cx="118" cy="101" rx="13" ry="8" fill="url(#gBlush)"/>

                <!-- Rambut depan & poni -->
                <path d="M44 86 C42 48, 61 30, 90 30 C119 30, 138 48, 136 86 C130 70, 124 60, 114 58 C110 67, 103 71, 99 59 C92 70, 83 75, 78 60 C69 70, 59 70, 54 60 C48 69, 47 78, 44 86 Z" fill="url(#gHair)" stroke="#42281c" stroke-width="2"/>
                <!-- Kilau rambut halus & anak rambut samping pipi -->
                <path d="M62 47 Q76 41 88 46 M97 46 Q109 41 120 47" stroke="#9e7258" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.5"/>
                <path d="M50 75 Q46 93 52 106 M130 75 Q134 93 128 106" stroke="#42281c" stroke-width="2.1" fill="none" stroke-linecap="round"/>

                <!-- Alis, Mata, Hidung, Mulut -->
                ${brows}
                ${eyes}
                <path d="M90 93 Q88 97 91 99" stroke="#8c5848" stroke-width="1.7" fill="none" stroke-linecap="round"/>
                ${mouth}
                ${extra}
            </svg>`;
            return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
        }

        // Karakter Laki-laki: Rambut hitam pendek berponi rapi, alat bantu dengar krem di telinga kiri gambar,
        // mata gelap khas anime chibi tanpa sclera besar, jas biru langit berkerah V, kemeja putih, dasi biru tua,
        // celana pendek biru gelap bersabuk hitam + gesper, tangan kanan melambai lembut di dekat dagu
        let eyes = `
            <ellipse cx="68" cy="88" rx="9.2" ry="11.4" fill="#231c1a"/>
            <path d="M58 81 Q68 75 78 81" stroke="#231c1a" stroke-width="2.1" fill="none" stroke-linecap="round"/>
            <ellipse cx="112" cy="88" rx="9.2" ry="11.4" fill="#231c1a"/>
            <path d="M102 81 Q112 75 122 81" stroke="#231c1a" stroke-width="2.1" fill="none" stroke-linecap="round"/>
        `;
        let brows = `
            <path d="M58 70 Q68 66 78 71" stroke="#231c1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <path d="M102 71 Q112 66 122 70" stroke="#231c1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        `;
        let mouth = `<path d="M81 106 Q90 113 99 106" stroke="#7d4a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
        let extra = '';

        if (mood === 'sad') {
            eyes = `
                <path d="M58 89 Q68 83 78 89" stroke="#231c1a" stroke-width="3" fill="none" stroke-linecap="round"/>
                <path d="M102 89 Q112 83 122 89" stroke="#231c1a" stroke-width="3" fill="none" stroke-linecap="round"/>
            `;
            brows = `
                <path d="M59 74 Q68 70 77 69" stroke="#231c1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
                <path d="M103 69 Q112 70 121 74" stroke="#231c1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            `;
            mouth = `<path d="M82 110 Q90 104 98 110" stroke="#7d4a3a" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
            extra = `<path d="M61 95 Q58 103 62 105 Q66 103 63 95 Z" fill="#74b9ff"/>`;
        } else if (mood === 'confused') {
            brows = `
                <path d="M58 72 Q68 68 77 71" stroke="#231c1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
                <path d="M103 67 Q112 63 122 68" stroke="#231c1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            `;
            mouth = `<path d="M82 108 Q86 105 90 108 Q94 111 98 108" stroke="#7d4a3a" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
            extra = `<text x="140" y="46" font-size="24" font-weight="900" fill="#e67e22">?</text>`;
        } else if (mood === 'ecstatic') {
            eyes = `
                <path d="M58 89 Q68 78 78 89" stroke="#231c1a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
                <path d="M102 89 Q112 78 122 89" stroke="#231c1a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
            `;
            mouth = `<path d="M80 104 Q90 116 100 104 Z" fill="#e87a7a" stroke="#7d4a3a" stroke-width="1.9"/>`;
            extra = `<text x="138" y="40" font-size="20">⭐</text><text x="20" y="44" font-size="18">✨</text>`;
        }

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220">
            <defs>
                <linearGradient id="bHair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#302d30"/>
                    <stop offset="100%" stop-color="#171617"/>
                </linearGradient>
                <linearGradient id="bBlazer" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#a1cde9"/>
                    <stop offset="100%" stop-color="#80b5d9"/>
                </linearGradient>
                <radialGradient id="bBlush" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#f09278" stop-opacity="0.72"/>
                    <stop offset="100%" stop-color="#f09278" stop-opacity="0"/>
                </radialGradient>
            </defs>

            <!-- Kaki, kaus kaki putih & sepatu biru gelap -->
            <rect x="69" y="182" width="15" height="20" rx="4" fill="#fee8db" stroke="#b5836d" stroke-width="1.5"/>
            <rect x="96" y="182" width="15" height="20" rx="4" fill="#fee8db" stroke="#b5836d" stroke-width="1.5"/>
            <rect x="69" y="194" width="15" height="9" fill="#ffffff" stroke="#8a7c76" stroke-width="1.3"/>
            <rect x="96" y="194" width="15" height="9" fill="#ffffff" stroke="#8a7c76" stroke-width="1.3"/>
            <ellipse cx="76.5" cy="207" rx="10" ry="7" fill="#3a4c61" stroke="#202c3a" stroke-width="1.8"/>
            <ellipse cx="103.5" cy="207" rx="10" ry="7" fill="#3a4c61" stroke="#202c3a" stroke-width="1.8"/>

            <!-- Celana pendek biru gelap -->
            <path d="M62 162 L118 162 L121 190 L96 192 L90 175 L84 192 L59 190 Z" fill="#42566e" stroke="#243345" stroke-width="2" stroke-linejoin="round"/>

            <!-- Sabuk hitam & gesper perak -->
            <path d="M62 161 Q90 165 118 161" stroke="#1c2126" stroke-width="3.5" fill="none"/>
            <rect x="86" y="159.5" width="8" height="5" rx="1.6" fill="#ffffff" stroke="#1c2126" stroke-width="1.3"/>

            <!-- Jas / Seragam biru langit -->
            <path d="M55 126 Q90 118 125 126 L131 162 L52 162 Z" fill="url(#bBlazer)" stroke="#43637d" stroke-width="2" stroke-linejoin="round"/>
            <!-- Lengan kiri (sisi kanan gambar) santai di samping -->
            <path d="M121 128 L136 160 L121 170 L114 153 Z" fill="url(#bBlazer)" stroke="#43637d" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="127" cy="168" r="6.5" fill="#fee8db" stroke="#b5836d" stroke-width="1.5"/>
            <!-- Lengan kanan (sisi kiri gambar) ditekuk mengangkat tangan -->
            <path d="M59 128 Q34 139 40 156 Q47 166 66 153 L70 139 Z" fill="url(#bBlazer)" stroke="#43637d" stroke-width="2" stroke-linejoin="round"/>
            <!-- Garis tengah jas & kancing -->
            <line x1="90" y1="139" x2="90" y2="162" stroke="#43637d" stroke-width="1.4"/>
            <circle cx="86.5" cy="147" r="1.6" fill="#43637d"/>
            <circle cx="86.5" cy="155" r="1.6" fill="#43637d"/>

            <!-- Kemeja putih, kerah jas V & dasi biru tua -->
            <polygon points="77,123 103,123 90,141" fill="#ffffff" stroke="#43637d" stroke-width="1.5" stroke-linejoin="round"/>
            <polygon points="75,123 81,123 89,140 79,135" fill="#8dc0e2" stroke="#43637d" stroke-width="1.3" stroke-linejoin="round"/>
            <polygon points="105,123 99,123 91,140 101,135" fill="#8dc0e2" stroke="#43637d" stroke-width="1.3" stroke-linejoin="round"/>
            <polygon points="86.5,126 93.5,126 94.5,137 90,141 85.5,137" fill="#294263"/>

            <!-- Leher -->
            <rect x="85" y="114" width="10" height="12" rx="4" fill="#f3cbb6"/>

            <!-- Telinga kanan (sisi kanan gambar) -->
            <circle cx="136" cy="91" r="9.5" fill="#fee8db" stroke="#b5836d" stroke-width="1.7"/>
            <path d="M134 88 Q138 89 137 95" stroke="#8c5848" stroke-width="1.5" fill="none" stroke-linecap="round"/>

            <!-- Telinga kiri (sisi kiri gambar) + Alat Bantu Dengar (Hearing Aid) krem -->
            <circle cx="44" cy="91" r="9.5" fill="#fee8db" stroke="#b5836d" stroke-width="1.7"/>
            <path d="M39 81 C45 77, 52 83, 51 91 C51 97, 48 100, 44 100 C40 100, 40 94, 44 92 C46 90, 45 84, 39 84 Z" fill="#e6dab8" stroke="#9e8c59" stroke-width="1.6"/>
            <circle cx="44.5" cy="96" r="3" fill="#b39f6b"/>

            <!-- Kepala / Wajah -->
            <ellipse cx="90" cy="82" rx="45" ry="43" fill="#fee8db" stroke="#b5836d" stroke-width="1.9"/>

            <!-- Pipi merona -->
            <ellipse cx="60" cy="101" rx="14" ry="8.5" fill="url(#bBlush)"/>
            <ellipse cx="120" cy="101" rx="14" ry="8.5" fill="url(#bBlush)"/>

            <!-- Rambut hitam pendek berponi berlapis -->
            <path d="M43 84 C39 48, 59 27, 90 27 C122 27, 142 47, 137 84 L131 75 L126 86 L122 67 L114 76 L108 62 L99 72 L92 60 L82 72 L75 58 L65 73 L57 63 L52 80 Z" fill="url(#bHair)" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M46 56 L34 65 L45 65" fill="url(#bHair)" stroke="#111111" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M66 43 Q80 37 94 42 M102 42 Q114 38 124 44" stroke="#4f4c52" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.55"/>

            <!-- Alis, Mata, Hidung, Mulut -->
            ${brows}
            ${eyes}
            <path d="M90 92 Q88 96 91 98" stroke="#7d4a3a" stroke-width="1.7" fill="none" stroke-linecap="round"/>
            ${mouth}

            <!-- Tangan kanan melambai lembut di dekat dagu -->
            <g fill="#fee8db" stroke="#c28971" stroke-width="1.6" stroke-linejoin="round">
                <path d="M64 146 C57 137, 58 126, 60 118 C61 114, 65 115, 65 120 L66 127 L68 116 C69 112, 74 113, 73 118 L72 128 L77 117 C79 114, 83 116, 81 121 L76 131 L84 125 C87 123, 89 126, 85 130 L77 137 C83 136, 87 138, 84 142 C79 145, 73 146, 66 149 Z"/>
            </g>
            ${extra}
        </svg>`;
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }
