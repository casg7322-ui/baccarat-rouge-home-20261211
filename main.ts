// Baccarat Rouge 540 home recipe, v2. Original inspired-by blend
// built on the public saffron / amberwood / balsam spine, weighed
// in grams: concentrate sums to 6.00g/100%, batch dilutes to 20%.
// V2 fixes over v1 (rank 256, round 1): clear sentences instead of
// dense abbreviations, the warm-alcohol splash is quantified as
// 3.00g of the 24.00g total (3.00 + 21.00 = 24.00), saffron and
// jasmine enter as realistic 10% pre-dilutions instead of neat
// absolutes, the amberwood note is the buyable Iso E Super, a
// supplier is named, and a chill/filter finish plus a use-within
// note are included. Gate: 1-1000 chars. All gram/%/dilution
// math below is pinned exactly.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry = `BR540 at home: 30g, 20% inspired-by, not the house formula.
Perfumer's Apprentice; 0.01g scale, alcohol 96%.
Concentrate 6.00g: ambroxan 1.50g/25%, ethyl maltol 10% 0.90g/15%; base: cedar 0.42g/7%, fir balsam abs. 10% 0.30g/5%, atranol-free oakmoss 10% 0.30g/5%; heart: Iso E Super (amberwood) 0.90g/15%, ambergris accord 0.18g/3%, hedione 0.60g/10% (lifts jasmine); top: jasmine abs. 10% 0.60g/10%, safranal 10% (saffron) 0.30g/5%.
Dissolve ambroxan+maltol in 3.00g warm alcohol (of 24g); rewarm if crystals form. Add base/heart/top. Seal 72h dark; add 21.00g. Macerate 28 days dark, shake daily week one. Blotter day 14/28: amber joins, settled (sugar under amber, bite gone). Chill 24h, filter if cloudy.
Too sweet: swap 0.20g maltol solution to cedar next. Medicinal: rest 7 more days, add nothing.
Wear 1-2 sprays unrubbed. Patch-test inner elbow 24h. Flammable: ventilate/gloves, avoid eyes/skin. Oakmoss neat 0.1% final: obey IFRA/SDS. Label/date; store upright cool/dark; use in a year.`;

function validate(text: string): void {
  if (text.length < 1 || text.length > 1000) throw new Error(`gate length ${text.length}`);
  if (text.length + 1 > 1000) throw new Error(`gate length with newline ${text.length + 1}`);
  if (!text.trim()) throw new Error("gate blank");
  const required = ["not the house formula", "Perfumer's Apprentice", "0.01g scale", "Iso E Super (amberwood)", "atranol-free oakmoss 10%", "safranal 10% (saffron)", "hedione 0.60g/10% (lifts jasmine)", "3.00g warm alcohol (of 24g)", "add 21.00g", "Seal 72h dark", "Macerate 28 days dark", "Blotter day 14/28", "settled (sugar under amber, bite gone)", "Chill 24h, filter if cloudy", "swap 0.20g maltol solution to cedar next", "rest 7 more days, add nothing", "Patch-test inner elbow 24h", "Oakmoss neat 0.1% final: obey IFRA/SDS", "use in a year", "Wear 1-2 sprays unrubbed"];
  for (const needle of required) {
    if (!text.includes(needle)) throw new Error(`missing ${needle}`);
  }
  // Weighed concentrate in printed order: ambroxan, ethyl maltol
  // 10%, cedar, fir balsam abs. 10%, atranol-free oakmoss 10%,
  // Iso E Super, ambergris accord, hedione, jasmine abs. 10%,
  // safranal 10%.
  const grams = [1.50, 0.90, 0.42, 0.30, 0.30, 0.90, 0.18, 0.60, 0.60, 0.30];
  const total = grams.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 6.00) > 1e-9) throw new Error("concentrate sum");
  const percents = [25, 15, 7, 5, 5, 15, 3, 10, 10, 5];
  if (Math.abs(percents.reduce((a, b) => a + b, 0) - 100) > 1e-9) throw new Error("percent sum");
  for (let i = 0; i < grams.length; i++) {
    if (Math.abs((grams[i] / total) * 100 - percents[i]) > 1e-9) throw new Error(`percent drift ${i}`);
  }
  // Batch: 6.00g concentrate + 24.00g alcohol = 30g at exactly 20%.
  if (Math.abs(total + 24.00 - 30) > 1e-9) throw new Error("batch mass");
  if (Math.abs(total / 30 - 0.20) > 1e-9) throw new Error("dilution 20%");
  // Splash accounting: the 3.00g used to dissolve the crystals is
  // taken from the 24.00g alcohol total, so 3.00 + 21.00 = 24.00
  // and the finished batch stays exactly 30g.
  if (Math.abs(3.00 + 21.00 - 24.00) > 1e-9) throw new Error("splash accounting");
  // Pre-dilution neat contents: ethyl maltol 10% 0.90g carries
  // 0.09g neat; jasmine abs. 10% 0.60g carries 0.06g neat; fir
  // balsam abs. 10% 0.30g and safranal 10% 0.30g carry 0.03g neat.
  if (Math.abs(0.90 * 0.10 - 0.09) > 1e-9) throw new Error("maltol neat");
  if (Math.abs(0.60 * 0.10 - 0.06) > 1e-9) throw new Error("jasmine neat");
  if (Math.abs(0.30 * 0.10 - 0.03) > 1e-9) throw new Error("fir/safranal neat");
  // Oakmoss safety math: 0.30g of a 10% solution carries 0.03g
  // neat oakmoss, exactly 0.1% of the finished 30g batch (IFRA).
  if (Math.abs(0.30 * 0.10 / 30 - 0.001) > 1e-9) throw new Error("oakmoss final");
  // Ambroxan trail: 25% of concentrate = 5.0% of the finished scent.
  if (Math.abs(1.50 / 30 - 0.05) > 1e-9) throw new Error("ambroxan final");
  // Too-sweet correction is a swap, not an addition: moving 0.20g
  // from ethyl maltol solution (0.90g) to cedar (0.42g) keeps the
  // concentrate at exactly 6.00g, so the 20% dilution still holds.
  if (Math.abs((0.90 - 0.20) + (0.42 + 0.20) + (total - 0.90 - 0.42) - 6.00) > 1e-9) throw new Error("swap keeps total");
}

validate(entry);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry + "\n", "utf8");
