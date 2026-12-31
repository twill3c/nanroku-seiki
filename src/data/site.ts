import { COMPANY } from "./company";

/** 検索結果に出る紹介文の書き出し(F-13)。検索結果だけを見た人が、実在の会社と思い込まないように付ける */
export const FICTION_LEAD = `架空の会社「${COMPANY.name}」のサイトの見本です。`;

export const SITE = {
  title: `${COMPANY.name}（架空の会社のサイトの見本）`,
  titleTemplate: `%s | ${COMPANY.name}（架空の会社）`,
  description:
    "山梨県北杜市、八ヶ岳南麓の架空の EMS 企業。産業用ロボット向け制御基板と医療機器向けセンサモジュールの受託製造、自動化・データ分析システムの受託開発。AI による外観検査と生産計画最適化のデモを掲載しています。",
} as const;

/**
 * ナビゲーション。
 *
 * `ready: false` のページはまだ存在しない(ループごとに追加される)。
 * 静的書き出しでは存在しないルートへのリンクがそのまま 404 になるので、
 * 「予定はあるが未実装」を型として持ち、出さないことで防ぐ。
 */
export type NavItem = {
  href: string;
  label: string;
  ready: boolean;
};

export const NAV: readonly NavItem[] = [
  { href: "/business", label: "事業内容", ready: true },
  { href: "/facility", label: "設備・工程", ready: true },
  { href: "/technology", label: "技術", ready: true },
  { href: "/quality", label: "品質保証", ready: true },
  { href: "/company", label: "会社案内", ready: true },
  { href: "/recruit", label: "採用", ready: true },
  { href: "/contact", label: "お問い合わせ", ready: true },
] as const;

export function readyNav(): NavItem[] {
  return NAV.filter((n) => n.ready);
}

/**
 * フリート共通フッタの 5 項目(N-06)。並びと項目数は規約で固定されている。
 * 解説 2 本の原稿は docs/ にある。
 * `href` が null のものは公開待ち(F-16)。リンクにせず、印だけ出す。
 */
export type FooterLink = { label: string; href: string | null };

export const REPO_URL = "https://github.com/twill3c/nanroku-seiki";

/**
 * 著作権表示。**リンクの文言には含めない**(規約: MIT License © 2026 坂田哲朗 ・ …)。
 * リンクは LICENSE を指すので、リンク文言は権利の名前だけにする。
 */
export const COPYRIGHT = "© 2026 坂田哲朗";

export const FLEET_FOOTER: readonly FooterLink[] = [
  { label: "MIT License", href: `${REPO_URL}/blob/main/LICENSE` },
  { label: "GitHub", href: REPO_URL },
  {
    label: "南麓精機の見方",
    href: "https://claude.ai/code/artifact/bea05cb0-19df-4448-a3a2-f6c630367e79",
  },
  {
    label: "設計図",
    href: "https://claude.ai/code/artifact/0dc25458-eb75-44e4-81e2-e9a09b9c4aa8",
  },
  { label: "App Menu", href: "https://app-menu-amber.vercel.app/" },
] as const;
