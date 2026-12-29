/**
 * 社章。写真素材を持たない(N-02)ので、ロゴも SVG で組む。
 * 湧き水を三つに等しく分ける八ヶ岳南麓の「三分一湧水」を、
 * 一つのビアから出る三本の配線に見立てた形。等分なので三本の太さは揃える。
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      role="img"
      aria-label="南麓精機の社章"
    >
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="3"
        fill="none"
        stroke="var(--color-suji)"
        strokeWidth="1.5"
      />
      {/* 源 */}
      <path
        d="M20 7 L20 14"
        fill="none"
        stroke="var(--color-hanare)"
        strokeWidth="2.6"
        strokeLinecap="square"
      />
      {/* 三等分。直交と 45 度だけで曲がる */}
      <path
        d="M20 14 L20 32 M20 14 L10 24 L10 32 M20 14 L30 24 L30 32"
        fill="none"
        stroke="var(--color-do)"
        strokeWidth="2"
        strokeLinecap="square"
      />
      {/* ビア */}
      <circle cx="20" cy="14" r="3" fill="var(--color-tetsu)" stroke="var(--color-hanare)" strokeWidth="1.4" />
      <circle cx="10" cy="32" r="1.8" fill="var(--color-hanare)" />
      <circle cx="20" cy="32" r="1.8" fill="var(--color-hanare)" />
      <circle cx="30" cy="32" r="1.8" fill="var(--color-hanare)" />
    </svg>
  );
}
