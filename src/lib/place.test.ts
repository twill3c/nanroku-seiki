import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { stripComments } from "./strip-comments";
import { HERO_VIEWBOX, contourBands } from "./hero";
import { SITE_URL } from "./jsonld";
import { FLEET_FOOTER, REPO_URL } from "@/data/site";
import { COMPANY } from "@/data/company";
import { HISTORY } from "@/data/history";

/*
  移植(loop_009)の検査。千曲精機(長野県佐久市)から南麓精機(山梨県北杜市)へ
  設定を移したとき、文字列は図・画像・構造化データに散っている。
  一つ残っただけでも「どこの会社か」が食い違うので、機械に探させる。
*/

const ROOT = path.resolve(__dirname, "../..");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const full = path.join(dir, e);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const OLD = /千曲|ちくま|chikuma|佐久|長野|信州|浅間|上信越|北陸新幹線/i;

describe("所在地の移し替え(T-200・T-201 / SPEC §2)", () => {
  const shipped = walk(path.join(ROOT, "src")).filter(
    (f) => /\.(ts|tsx|css|svg)$/.test(f) && !/\.test\.ts$/.test(f),
  );

  it("T-200 出荷するソースに、移植元の社名と地名が残っていない", () => {
    expect(shipped.length).toBeGreaterThan(0);
    const hits = shipped.flatMap((f) =>
      stripComments(readFileSync(f, "utf8"))
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => OLD.test(l))
        .map((l) => `${path.relative(ROOT, f)}: ${l}`),
    );
    expect(hits).toEqual([]);
  });

  it("T-200 検査の型が悪い例を捕まえ、正当な例を撃たない(陽性対照)", () => {
    for (const bad of ["株式会社 千曲精機", "CHIKUMA SEIKI", "佐久平", "浅間山"])
      expect(OLD.test(bad), bad).toBe(true);
    for (const good of ["株式会社 南麓精機", "山梨県北杜市", "八ヶ岳南麓"])
      expect(OLD.test(good), good).toBe(false);
  });

  it("T-200 解説 2 本が、移植元ではなくこのサイトのものを指す", () => {
    // 期待値の出所: 設計図の原稿が、見方のアドレスを本文に持っている
    const guide = readFileSync(path.join(ROOT, "docs/sekkeizu.html"), "utf8");
    const href = (label: string) =>
      FLEET_FOOTER.find((f) => f.label === label)?.href ?? "";
    expect(href("南麓精機の見方")).toMatch(/\/artifact\/[0-9a-f-]{36}$/);
    expect(guide).toContain(href("南麓精機の見方"));
    // 千曲精機版の 2 本へ戻っていない
    for (const f of FLEET_FOOTER)
      expect(f.href, f.label).not.toMatch(/83999a9b|11e0a957/);
  });

  it("T-203 GitHub と LICENSE のリンクが、このサイト自身のリポジトリを指す", () => {
    // 期待値の出所: package.json の name(リポジトリ名と揃える規約 — loop_008)
    const { name } = JSON.parse(
      readFileSync(path.join(ROOT, "package.json"), "utf8"),
    );
    expect(REPO_URL).toBe(`https://github.com/twill3c/${name}`);
    const href = (label: string) =>
      FLEET_FOOTER.find((f) => f.label === label)?.href;
    expect(href("GitHub")).toBe(REPO_URL);
    expect(href("MIT License")).toBe(`${REPO_URL}/blob/main/LICENSE`);
  });

  it("T-201 北杜市の名を、市ができた 2004 年より前の沿革に使わない", () => {
    // 外部権威: 北杜市は 2004-11-01 に 7 町村の合併で発足(北杜市の公表)
    expect(COMPANY.address.locality).toBe("北杜市");
    for (const h of HISTORY.filter((h) => h.year < 2004))
      expect(h.title + h.body, String(h.year)).not.toContain("北杜市");
  });
});

describe("ヒーローの地形(T-202 / F-01)", () => {
  /** 等高線の、左端・中央・右端の高さ */
  const bands = contourBands(7).map((c) => {
    const ys = c.d
      .slice(1)
      .split(" L")
      .map((p) => Number(p.split(" ")[1]));
    return { left: ys[0], mid: ys[(ys.length - 1) / 2], right: ys[ys.length - 1], ys };
  });

  it("T-202 裾野の形になっている(中央が南へ張り出す)", () => {
    for (const b of bands) {
      expect(b.mid).toBeGreaterThan(b.left);
      expect(b.mid).toBeGreaterThan(b.right);
    }
  });

  it("T-202 山に近いほど線が詰まり、下るほど間が開く", () => {
    const gaps = bands.slice(1).map((b, i) => b.mid - bands[i].mid);
    for (let i = 1; i < gaps.length; i++)
      expect(gaps[i]).toBeGreaterThan(gaps[i - 1]);
  });

  it("T-202 等高線どうしが交わらない", () => {
    for (let i = 1; i < bands.length; i++)
      bands[i].ys.forEach((y, j) => expect(y).toBeGreaterThan(bands[i - 1].ys[j]));
    expect(bands[0].ys.every((y) => y >= 0 && y <= HERO_VIEWBOX.h)).toBe(true);
  });
});

describe("配信先の設定(T-210 / N-07)", () => {
  it("T-210 wrangler.jsonc の独自ドメインと SITE_URL が一致する", () => {
    const conf = readFileSync(path.join(ROOT, "wrangler.jsonc"), "utf8");
    const hosts = [...conf.matchAll(/"pattern":\s*"([^"]+)"/g)].map((m) => m[1]);
    expect(hosts).toEqual([new URL(SITE_URL).host]);
    // 静的なファイルだけを配る。プログラム(main)を持たない
    expect(conf).not.toMatch(/"main"\s*:/);
  });

  it("T-211 拡張子の無い OG 画像に image/png を与えている", () => {
    // 静的書き出しでは拡張子なしで書かれ、配信側が種別を判定できない(loop_008)
    const headers = readFileSync(path.join(ROOT, "public/_headers"), "utf8");
    for (const p of ["/opengraph-image", "/technology/opengraph-image"])
      expect(headers).toMatch(
        new RegExp(`^${p}\\r?\\n(?:[ \\t]+.*\\r?\\n)*?[ \\t]+Content-Type: image/png`, "m"),
      );
    expect(existsSync(path.join(ROOT, "vercel.json"))).toBe(false);
  });
});
