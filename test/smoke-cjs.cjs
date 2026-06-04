const { qiGuaByTrigrams } = require("../dist/index.cjs");

const chart = qiGuaByTrigrams({ upper: "乾", lower: "兑", movingLine: 4 });
if (chart.mainHexagram.fullName !== "天泽履") {
  throw new Error("CJS smoke test failed");
}
