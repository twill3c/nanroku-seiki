import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FICTION_LEAD, SITE } from "./site";

// T-026: 検索結果の題名と紹介文(F-13)
// 期待値の出所: SPEC F-13。検索結果だけを見た人が、実在の会社と思い込まないこと。
// 配信中の HTML は bin/check-production.mjs が見る。
const APP = join(process.cwd(), "src", "app");
const labelled = (src: string) => {
  const m = /description:([\s\S]*?),\s*alternates/.exec(src);
  return m !== null && (m[1].includes("架空の") || m[1].includes("FICTION_LEAD"));
};

describe("検索結果に架空と出る(T-026 / F-13)", () => {
  it("題名の既定と型、トップの紹介文に架空が入る", () => {
    expect(FICTION_LEAD).toContain("架空の");
    expect(SITE.title).toContain("架空の");
    expect(SITE.titleTemplate).toContain("架空の");
    expect(SITE.titleTemplate).toContain("%s");
    expect(SITE.description).toContain("架空の");
  });

  it("下層の全ページの紹介文に架空が入る", () => {
    const pages = readdirSync(APP).filter((d) => existsSync(join(APP, d, "page.tsx")));
    expect(pages.length).toBeGreaterThan(0);
    for (const d of pages) {
      expect(labelled(readFileSync(join(APP, d, "page.tsx"), "utf8")), d).toBe(true);
    }
  });

  it("検査の対照: 架空と無い紹介文を捕まえ、有るものは通す", () => {
    expect(labelled('description: "受託製造。",\n alternates: {}')).toBe(false);
    expect(labelled('description: "架空の会社。",\n alternates: {}')).toBe(true);
  });
});
