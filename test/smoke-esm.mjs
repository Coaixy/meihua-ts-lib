import { qiGuaByTrigrams } from "../dist/index.mjs";

const chart = qiGuaByTrigrams({ upper: "乾", lower: "兑", movingLine: 4 });
if (chart.mainHexagram.fullName !== "天泽履") {
  throw new Error("ESM smoke test failed");
}
