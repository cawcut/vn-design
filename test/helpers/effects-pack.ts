import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadPack } from "../../src/pack/load.js";
import { planProduction } from "../../src/plan/plan.js";

export interface EffectsPackOptions {
  /** A run with the result `partial` counts as verified (the pack says what it did not check). */
  allowPartial?: boolean;
  /** Fixed words may be drawn inside an SVG whose reason is per-frame. */
  fixedWordsInSvg?: boolean;
}

/** What a counter shows: digits with a separator and a unit, such as 12 %, 00:08, 3 / 3, 4.2 MB or 9s. */
const COUNTER = /^[\d\s.:,/%]*\d[\d\s.:,/%]*(s|MB)?$/;

/**
 * The tests every effects pack made of one SVG-and-recipe variant per effect shares: it lists exactly its variants (each
 * with a feasibility entry and a verification run that passed, or partly with `allowPartial`), spends and uploads
 * nothing, and draws its words as VN texts, never inside an SVG. An SVG may draw a counter (numbers that change every frame, reason per-frame); `fixedWordsInSvg` lets a
 * pack's rules put fixed words in per-frame SVGs.
 */
export function describeEffectsPack(dir: string, variants: string[], options: EffectsPackOptions = {}): void {
  const name = path.basename(dir);
  const json = async (rel: string) => JSON.parse(await readFile(path.join(dir, rel), "utf8"));

  describe(`the effects skill ${name}`, () => {
    it("has its variants, each with a recipe, a feasibility entry and a verification run", async () => {
      const manifest = await json("manifest.json");
      expect(manifest.variants.map((v: { id: string }) => v.id)).toEqual(variants);
      const f = (await json("feasibility.json")) as { effects: { id: string; status: string }[] };
      expect(f.effects.map((e) => e.id)).toEqual(variants);
      for (const e of f.effects) expect(["supported", "approximate"], e.id).toContain(e.status);
      const v = (await json("verification.json")) as { runs: { variant?: string; inputs: string; result: string }[] };
      for (const id of variants) {
        expect(
          v.runs.some(
            (r) =>
              (r.variant ?? r.inputs.split(" ")[0]) === id &&
              (r.result === "pass" || (options.allowPartial && r.result === "partial")),
          ),
          id,
        ).toBe(true);
      }
    });

    it("spends no credits and uploads nothing", async () => {
      for (const v of variants) {
        const pack = await loadPack(dir, v);
        const plan = await planProduction({ pack, inputs: {} });
        expect(plan.quoteSteps, v).toEqual([]);
        expect(plan.uploadSteps, v).toEqual([]);
      }
    });

    it("draws user words as VN texts; an SVG draws only counters, or fixed words when the skill allows it", async () => {
      const manifest = await json("manifest.json");
      for (const a of (manifest.assets as { path: string }[]).filter((x) => x.path.endsWith(".svg"))) {
        const svg = await readFile(path.join(dir, a.path), "utf8");
        const words = [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1] ?? "");
        const perFrame = svg.includes('data-vn-reason="per-frame"');
        const allowed = perFrame && (options.fixedWordsInSvg || words.every((w) => COUNTER.test(w)));
        if (!allowed) expect(svg, a.path).not.toMatch(/<text[\s>]/);
        expect(svg, a.path).toMatch(/data-vn-reason="(undrawable|steps|per-frame|group)"/);
      }
    });
  });
}
