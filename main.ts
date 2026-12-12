// Baccarat Rouge 540 home recipe, v3. The v2 blend proportions and
// every gram/percent/dilution figure are kept exactly; v3 changes
// presentation and completeness for the round-2 neighbours (v2 was
// rank 32 of 5,367). The single dense concentrate line becomes
// sectioned Top/Heart/Base lines, and the text now also carries a
// temperature range, an amber sprayer, a shake schedule, a blotter
// drydown timeline, a QC pass/fail line, three quantified swap
// fixes that each keep the concentrate at 6.00g, neck/chest wear,
// and a never-neat/heat/plastic warning. Gate: 1-1000 chars
// including the trailing newline. All math below is pinned.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry = `BR540 home 30g/20%, inspired-by, not house formula.
Perfumer's Apprentice; 0.01g scale, perfumer's alcohol 96%, amber sprayer.
Top (6g conc, g/%): jasmine abs 10% .60/10, safranal 10% (saffron) .30/5.
Heart: Iso E Super (amberwood) .90/15, ambergris accord .18/3, hedione .60/10.
Base: ambroxan 1.50/25, ethyl maltol 10% .90/15, cedar .42/7, fir balsam abs 10% .30/5, atranol-free oakmoss 10% .30/5.
Warm-dissolve ambroxan+maltol in 3.00g/24.00g alcohol; add base>heart>top. Seal 72h, 15-20C; add 21.00g. Macerate 28d dark, shake daily wk1, then weekly. Blotter d14/28: saffron-jasmine>sweet amber>cedar-fir. Chill 24h/filter if cloudy.
QC: clear/no crystals pass; harsh +7d rest or fail/rework.
Fixes, 6.00g kept: sweet -.20 maltol/+.20 cedar; medicinal -.10 safranal/+.10 hedione; thin +.20 ambroxan/-.20 Iso E.
Wear 1-2 sprays neck/chest unrubbed; patch-test 24h. Oakmoss 0.1% neat final (IFRA/SDS). Flammable: gloves/ventilation; no neat/heat/plastic. Label/date, upright cool/dark, use <1yr.`;

function validate(text: string): void {
  if (text.length < 1 || text.length > 1000) throw new Error(`gate length ${text.length}`);
  if (text.length + 1 > 1000) throw new Error(`gate length with newline ${text.length + 1}`);
  if (!text.trim()) throw new Error("gate blank");
  const required = [
    "inspired-by, not house formula",
    "Perfumer's Apprentice",
    "0.01g scale",
    "perfumer's alcohol 96%",
    "amber sprayer",
    "Top (6g conc, g/%): jasmine abs 10% .60/10, safranal 10% (saffron) .30/5.",
    "Heart: Iso E Super (amberwood) .90/15, ambergris accord .18/3, hedione .60/10.",
    "Base: ambroxan 1.50/25, ethyl maltol 10% .90/15, cedar .42/7, fir balsam abs 10% .30/5, atranol-free oakmoss 10% .30/5.",
    "Warm-dissolve ambroxan+maltol in 3.00g/24.00g alcohol; add base>heart>top.",
    "Seal 72h, 15-20C; add 21.00g.",
    "Macerate 28d dark, shake daily wk1, then weekly.",
    "Blotter d14/28: saffron-jasmine>sweet amber>cedar-fir.",
    "Chill 24h/filter if cloudy.",
    "QC: clear/no crystals pass; harsh +7d rest or fail/rework.",
    "Fixes, 6.00g kept: sweet -.20 maltol/+.20 cedar; medicinal -.10 safranal/+.10 hedione; thin +.20 ambroxan/-.20 Iso E.",
    "Wear 1-2 sprays neck/chest unrubbed; patch-test 24h.",
    "Oakmoss 0.1% neat final (IFRA/SDS).",
    "Flammable: gloves/ventilation; no neat/heat/plastic.",
    "Label/date, upright cool/dark, use <1yr.",
  ];
  for (const needle of required) {
    if (!text.includes(needle)) throw new Error(`missing ${needle}`);
  }
  // Section order is part of the recipe's readability: Top, Heart
  // and Base lines appear in that order, before the process, QC and
  // Fixes lines, so a reader mixes base>heart>top against a formula
  // already grouped by volatility.
  const sectionOrder = ["Top (6g conc", "Heart:", "Base:", "Warm-dissolve", "QC:", "Fixes, 6.00g kept:"];
  let cursor = -1;
  for (const section of sectionOrder) {
    const at = text.indexOf(section);
    if (at <= cursor) throw new Error(`section order ${section}`);
    cursor = at;
  }
  // Per-section subtotals pin the grouping itself: Top carries
  // 0.90g, Heart 1.68g and Base 3.42g of the 6.00g concentrate.
  const topGrams = 0.60 + 0.30;
  const heartGrams = 0.90 + 0.18 + 0.60;
  const baseGrams = 1.50 + 0.90 + 0.42 + 0.30 + 0.30;
  if (Math.abs(topGrams - 0.90) > 1e-9) throw new Error("top subtotal");
  if (Math.abs(heartGrams - 1.68) > 1e-9) throw new Error("heart subtotal");
  if (Math.abs(baseGrams - 3.42) > 1e-9) throw new Error("base subtotal");
  if (Math.abs(topGrams + heartGrams + baseGrams - 6.00) > 1e-9) throw new Error("section sum");
  // Weighed concentrate in printed Top/Heart/Base order: jasmine
  // abs 10%, safranal 10%, Iso E Super, ambergris accord, hedione,
  // ambroxan, ethyl maltol 10%, cedar, fir balsam abs 10%,
  // atranol-free oakmoss 10%. Grams are as-bought forms.
  const grams = [0.60, 0.30, 0.90, 0.18, 0.60, 1.50, 0.90, 0.42, 0.30, 0.30];
  const total = grams.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 6.00) > 1e-9) throw new Error("concentrate sum");
  const percents = [10, 5, 15, 3, 10, 25, 15, 7, 5, 5];
  if (Math.abs(percents.reduce((a, b) => a + b, 0) - 100) > 1e-9) throw new Error("percent sum");
  for (let i = 0; i < grams.length; i++) {
    if (Math.abs((grams[i] / total) * 100 - percents[i]) > 1e-9) throw new Error(`percent drift ${i}`);
  }
  // Batch: 6.00g concentrate + 24.00g alcohol = 30g at exactly 20%.
  if (Math.abs(total + 24.00 - 30) > 1e-9) throw new Error("batch mass");
  if (Math.abs(total / 30 - 0.20) > 1e-9) throw new Error("dilution 20%");
  // Splash accounting: the 3.00g used to warm-dissolve the crystals
  // comes out of the 24.00g alcohol total, so 3.00 + 21.00 = 24.00
  // and the finished batch stays exactly 30g.
  if (Math.abs(3.00 + 21.00 - 24.00) > 1e-9) throw new Error("splash accounting");
  // Pre-dilution neat contents: jasmine abs 10% 0.60g carries 0.06g
  // neat; safranal 10% 0.30g, fir balsam abs 10% 0.30g and oakmoss
  // 10% 0.30g each carry 0.03g neat; ethyl maltol 10% 0.90g
  // carries 0.09g neat.
  if (Math.abs(0.60 * 0.10 - 0.06) > 1e-9) throw new Error("jasmine neat");
  if (Math.abs(0.30 * 0.10 - 0.03) > 1e-9) throw new Error("safranal/fir/oakmoss neat");
  if (Math.abs(0.90 * 0.10 - 0.09) > 1e-9) throw new Error("maltol neat");
  // Oakmoss safety math: 0.03g neat oakmoss is exactly 0.1% of the
  // finished 30g batch.
  if (Math.abs(0.30 * 0.10 / 30 - 0.001) > 1e-9) throw new Error("oakmoss final");
  // Ambroxan trail: 25% of concentrate = 5% of the finished scent.
  if (Math.abs(1.50 / 30 - 0.05) > 1e-9) throw new Error("ambroxan final");
  // All three fixes are swaps, not additions, so each keeps the
  // concentrate at exactly 6.00g and the 20% dilution still holds:
  // too sweet moves 0.20g from ethyl maltol solution to cedar;
  // medicinal moves 0.10g from safranal solution to hedione; thin
  // moves 0.20g from Iso E Super to ambroxan.
  const sweetFix = total - 0.20 + 0.20;
  const medicinalFix = total - 0.10 + 0.10;
  const thinFix = total + 0.20 - 0.20;
  if (Math.abs(sweetFix - 6.00) > 1e-9) throw new Error("sweet swap keeps total");
  if (Math.abs(medicinalFix - 6.00) > 1e-9) throw new Error("medicinal swap keeps total");
  if (Math.abs(thinFix - 6.00) > 1e-9) throw new Error("thin swap keeps total");
  // Swap sources stay positive and swap targets stay in range:
  // maltol solution 0.90-0.20, safranal solution 0.30-0.10 and
  // Iso E Super 0.90-0.20 never go negative.
  if (0.90 - 0.20 <= 0 || 0.30 - 0.10 <= 0 || 0.90 - 0.20 <= 0) throw new Error("swap source");
}

validate(entry);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry + "\n", "utf8");
