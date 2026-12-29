/**
 * 所在地の略図(F-06)。
 *
 * **縮尺も座標も持たない。** 実在の区画を指さないための設計であり
 * (SPEC §6)、描くのは位置関係だけ——北に八ヶ岳、南に釜無川。そのあいだの裾野を、
 * 山側から小海線・中央自動車道・中央本線の順に通る、というところまで。
 * 番地も地図のピンも無い。
 */

const VB = { w: 560, h: 380 } as const;

/**
 * 地図のラベル。**必ず下敷きを敷く。**
 *
 * 略図では線とラベルの交差を避けきれない(河川と道路は実際に交わる)。
 * 位置をずらして逃げると、こんどはラベルが指すものから離れてしまうので、
 * 交差してもよいように背後を塗る。
 */
function MapLabel({
  x,
  y,
  color,
  size = 12,
  anchor = "start",
  children,
}: {
  x: number;
  y: number;
  color: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
  children: string;
}) {
  // 全角も半角も混ざるので、幅は文字数からの概算で足りる
  const width = children.length * size * 0.95 + 8;
  const left =
    anchor === "start"
      ? x - 4
      : anchor === "end"
        ? x - width + 4
        : x - width / 2;
  return (
    <g>
      <rect
        x={left}
        y={y - size}
        width={width}
        height={size * 1.45}
        rx="2"
        fill="#0d1620"
        fillOpacity="0.82"
      />
      <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor}>
        {children}
      </text>
    </g>
  );
}

export function AreaMap({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      className={className}
      role="img"
      aria-label="八ヶ岳南麓の位置関係を示す略図。縮尺は持たない"
    >
      <rect width={VB.w} height={VB.h} fill="#0d1620" />

      {/* 裾野。山から南へ扇のように張り出し、下るほど間が開く */}
      <g fill="none" stroke="var(--color-seiji)" strokeOpacity="0.18">
        {[84, 112, 148, 192, 244].map((y, i) => (
          <path
            key={y}
            d={`M0 ${y - 14} Q ${VB.w * 0.52} ${y + 44 + i * 6}, ${VB.w} ${y - 6}`}
            strokeWidth={1 + i * 0.25}
          />
        ))}
      </g>

      {/* 八ヶ岳。一つの峰ではなく、連なりとして描く */}
      <g>
        <path
          d="M176 92 L214 62 L232 70 L262 38 L280 52 L304 22 L326 48 L344 38 L372 66 L390 58 L430 92 Z"
          fill="var(--color-ban)"
          stroke="var(--color-suji)"
        />
        <path
          d="M292 36 L304 22 L316 36 L308 33 L302 38 Z M253 47 L262 38 L270 45 L262 44 Z"
          fill="var(--color-hakuro)"
          fillOpacity="0.5"
        />
        <MapLabel x={400} y={48} color="var(--color-usu)">
          八ヶ岳
        </MapLabel>
      </g>

      {/* 釜無川。裾野の南の縁を、北西から南東へ流れる */}
      <path
        d="M10 278 C 110 290, 190 326, 300 338 S 470 358, 552 372"
        fill="none"
        stroke="var(--color-seiji)"
        strokeWidth="7"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <MapLabel x={60} y={318} color="var(--color-seiji)">
        釜無川
      </MapLabel>

      {/* 中央本線 */}
      <path
        d="M20 236 L90 240 L260 274 L400 306 L540 340"
        fill="none"
        stroke="var(--color-usu)"
        strokeWidth="2.5"
        strokeDasharray="10 5"
      />
      <MapLabel x={546} y={318} color="var(--color-usu)" anchor="end">
        中央本線
      </MapLabel>

      {/* 小海線。中央本線から分かれて、山側へ登る */}
      <path
        d="M90 240 C 92 190, 140 164, 215 148 S 400 132, 460 118 S 530 92, 548 74"
        fill="none"
        stroke="var(--color-usu)"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <MapLabel x={500} y={132} color="var(--color-usu)">
        小海線
      </MapLabel>

      {/* 中央自動車道 */}
      <path
        d="M20 188 L180 214 L340 248 L540 292"
        fill="none"
        stroke="var(--color-do)"
        strokeWidth="4"
      />
      <MapLabel x={16} y={176} color="var(--color-do)">
        中央自動車道
      </MapLabel>

      {/* 三分一湧水。社章の由来 */}
      <g>
        <circle cx="222" cy="166" r="4" fill="var(--color-seiji)" />
        <MapLabel x={214} y={188} color="var(--color-seiji)" size={11} anchor="end">
          三分一湧水
        </MapLabel>
      </g>

      {/* 長坂インターチェンジ */}
      <g>
        <circle cx="300" cy="239.5" r="5" fill="var(--color-do)" />
        <MapLabel x={312} y={235} color="var(--color-hakuro)">
          長坂インターチェンジ
        </MapLabel>
      </g>

      {/* 工業団地。位置関係だけを示す帯で、区画は描かない */}
      <g>
        <rect
          x="318"
          y="160"
          width="150"
          height="52"
          rx="3"
          fill="var(--color-suji)"
          fillOpacity="0.85"
          stroke="var(--color-hanare)"
          strokeDasharray="4 3"
        />
        <text x="393" y="184" fontSize="13" fill="var(--color-hanare)" textAnchor="middle">
          工業団地
        </text>
        <text x="393" y="200" fontSize="10" fill="var(--color-usu)" textAnchor="middle">
          この一帯に当社があります
        </text>
      </g>

      {/* 方位 */}
      <g transform={`translate(${VB.w - 46} 40)`}>
        <path d="M0 -16 L6 6 L0 1 L-6 6 Z" fill="var(--color-usu)" />
        <text x="0" y="22" fontSize="10" fill="var(--color-usu)" textAnchor="middle">
          N
        </text>
      </g>

      <text x="12" y={VB.h - 8} fontSize="10" fill="var(--color-usu)" fillOpacity="0.7">
        位置関係だけの略図です。縮尺はありません。
      </text>
    </svg>
  );
}
