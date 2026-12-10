// Baccarat Rouge 540 home recipe from public notes (saffron/jasmine
// top; amberwood/ambergris heart; fir balsam, cedar, sugar cane,
// ambroxan, oakmoss base). Original inspired-by blend, weighed in
// grams: concentrate sums to 6.00g/100%, batch dilutes to 20%,
// concentrate rests 72h before a 28d maceration. Gate: 1-1000 chars.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const entry = `Baccarat Rouge 540 at home: 30g, 20% inspired-by. Supplier: aroma chems/accords; pharmacy: 96% alcohol; 0.01g scale, amber bottle.
Concentrate 6.00g: TOP saffron 0.30g/5%, jasmine absolute 0.36g/6%, hedione 0.60g/10% (lifts jasmine); HEART amberwood 0.72g/12%, ambergris accord 0.30g/5%; BASE ambroxan 1.80g/30%, ethyl maltol 10% (sugar cane) 0.90g/15%, fir balsam 0.30g/5%, cedarwood 0.42g/7%, oakmoss 10% 0.30g/5%. Saffron sparkle, amber spine, sugar drydown.
Mix: warm ambroxan+ethyl maltol till clear (crystals: warm+shake); fir/cedar/oakmoss, amber heart, hedione/jasmine/saffron last. Seal concentrate 72h dark. Dilute +24.00g alcohol =30g (6/30=20%). Macerate 28d dark, shake daily wk1; blotter d7/14/28 — settled when sugar sits under amber. Too sweet: +0.20g cedar next. Medicinal: rest 7d more.
Wear 1-2 sprays chest/neck, don't rub. Safety: patch-test elbow 24h; flammable, ventilate, gloves, off eyes; oakmoss neat 0.1% final — obey IFRA/SDS. Label/date; store upright cool/dark.`;

function validate(text: string): void {
  if (text.length < 1 || text.length > 1000) throw new Error(`gate length ${text.length}`);
  if (!text.trim()) throw new Error("gate blank");
  const required = ["saffron", "jasmine", "amberwood", "ambergris", "fir balsam", "cedarwood", "ethyl maltol", "ambroxan", "oakmoss", "72h", "28d", "6/30=20%", "patch-test", "IFRA"];
  for (const needle of required) {
    if (!text.includes(needle)) throw new Error(`missing ${needle}`);
  }
  // Weighed concentrate in printed order: saffron, jasmine, hedione,
  // amberwood, ambergris, ambroxan, ethyl maltol 10%, fir balsam,
  // cedarwood, oakmoss 10%.
  const grams = [0.30, 0.36, 0.60, 0.72, 0.30, 1.80, 0.90, 0.30, 0.42, 0.30];
  const total = grams.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 6.00) > 1e-9) throw new Error("concentrate sum");
  const percents = [5, 6, 10, 12, 5, 30, 15, 5, 7, 5];
  if (Math.abs(percents.reduce((a, b) => a + b, 0) - 100) > 1e-9) throw new Error("percent sum");
  for (let i = 0; i < grams.length; i++) {
    if (Math.abs((grams[i] / total) * 100 - percents[i]) > 1e-9) throw new Error(`percent drift ${i}`);
  }
  // Batch: 6.00g concentrate + 24.00g alcohol = 30g at exactly 20%.
  if (Math.abs(total + 24.00 - 30) > 1e-9) throw new Error("batch mass");
  if (Math.abs(total / 30 - 0.20) > 1e-9) throw new Error("dilution 20%");
  // Oakmoss safety math: 0.30g of a 10% solution carries 0.03g neat
  // oakmoss, which is exactly 0.1% of the finished 30g batch.
  if (Math.abs(0.30 * 0.10 / 30 - 0.001) > 1e-9) throw new Error("oakmoss final");
  // Ambroxan trail: 30% of concentrate = 6.0% of the finished scent.
  if (Math.abs(1.80 / 30 - 0.06) > 1e-9) throw new Error("ambroxan final");
}

validate(entry);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry + "\n", "utf8");
