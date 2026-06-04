import { describe, expect, test } from "bun:test";
import {
  normalizeModulo,
  qiGuaByCounts,
  qiGuaByTime,
  qiGuaByTrigrams,
  trigramFromMeihuaNumber,
} from "../src";

describe("八卦取数", () => {
  test("按梅花八卦数映射八卦", () => {
    expect(trigramFromMeihuaNumber(1).name).toBe("乾");
    expect(trigramFromMeihuaNumber(2).name).toBe("兑");
    expect(trigramFromMeihuaNumber(8).name).toBe("坤");
  });

  test("取余为 0 时归为模数本身", () => {
    expect(normalizeModulo(8, 8)).toBe(8);
    expect(normalizeModulo(16, 8)).toBe(8);
    expect(normalizeModulo(6, 6)).toBe(6);
    expect(normalizeModulo(12, 6)).toBe(6);
  });
});

describe("梅花排盘", () => {
  test("农历 2024 年三月十七申时得天泽履四爻动", () => {
    const chart = qiGuaByTime({
      calendar: "lunar",
      year: 2024,
      month: 3,
      day: 17,
      hour: 16,
    });

    expect(chart.source.method).toBe("time");
    if (chart.source.method === "time") {
      expect(chart.source.numbers).toEqual({ year: 5, month: 3, day: 17, hour: 9 });
      expect(chart.source.yearBranch.name).toBe("辰");
      expect(chart.source.hourBranch.name).toBe("申");
    }
    expect(chart.mainHexagram.fullName).toBe("天泽履");
    expect(chart.mainHexagram.upper).toBe("乾");
    expect(chart.mainHexagram.lower).toBe("兑");
    expect(chart.mainHexagram.upperTrigram.key).toBe("乾");
    expect(chart.mainHexagram.lowerTrigram.key).toBe("兑");
    expect("symbol" in chart.mainHexagram).toBe(false);
    expect("symbol" in chart.mainHexagram.upperTrigram).toBe(false);
    expect(chart.movingLine).toBe(4);
    expect(chart.changedHexagram.fullName).toBe("风泽中孚");
    expect(chart.mutualHexagram.fullName).toBe("风火家人");
    expect(chart.oppositeHexagram.fullName).toBe("地山谦");
    expect(chart.reversedHexagram.fullName).toBe("风天小畜");
    expect(chart.body.trigram.name).toBe("兑");
    expect(chart.use.trigram.name).toBe("乾");
    expect(chart.elementRelation.kind).toBe("same");
    expect(chart.time?.solar).toEqual({
      year: 2024,
      month: 4,
      day: 25,
      hour: 16,
      minute: 0,
      second: 0,
      text: "2024年4月25日 16:00:00",
    });
    expect(chart.time?.lunar).toEqual({
      year: 2024,
      month: 3,
      day: 17,
      hour: 16,
      minute: 0,
      second: 0,
      leapMonth: false,
      text: "农历甲辰年三月十七壬申时",
    });
    expect(chart.time?.ganzhi.year.name).toBe("甲辰");
    expect(chart.time?.ganzhi.month.name).toBe("戊辰");
    expect(chart.time?.ganzhi.day.name).toBe("己未");
    expect(chart.time?.ganzhi.hour.name).toBe("壬申");
    expect(chart.time?.dayVoidBranches.map((branch) => branch.name)).toEqual(["子", "丑"]);
  });

  test("排盘结果包含纳甲纳支、先天数与后天数", () => {
    const chart = qiGuaByTime({
      calendar: "lunar",
      year: 2024,
      month: 3,
      day: 17,
      hour: 16,
    });

    // 本卦：天泽履（上乾下兑）
    // 上卦乾纳甲壬，纳支戌亥（西北六宫）
    expect(chart.mainHexagram.upperNajia.stems.map((s) => s.name)).toEqual(["甲", "壬"]);
    expect(chart.mainHexagram.upperNajia.branches.map((b) => b.name)).toEqual(["戌", "亥"]);
    // 下卦兑纳丁，纳支酉（正西七宫）
    expect(chart.mainHexagram.lowerNajia.stems.map((s) => s.name)).toEqual(["丁"]);
    expect(chart.mainHexagram.lowerNajia.branches.map((b) => b.name)).toEqual(["酉"]);

    // 互卦：风火家人（上巽下离）
    expect(chart.mutualHexagram.upperNajia.stems.map((s) => s.name)).toEqual(["辛"]);
    expect(chart.mutualHexagram.upperNajia.branches.map((b) => b.name)).toEqual(["辰", "巳"]);
    expect(chart.mutualHexagram.lowerNajia.stems.map((s) => s.name)).toEqual(["己"]);

    // 变卦：风泽中孚（上巽下兑）
    expect(chart.changedHexagram.upperNajia.stems.map((s) => s.name)).toEqual(["辛"]);
    expect(chart.changedHexagram.lowerNajia.stems.map((s) => s.name)).toEqual(["丁"]);

    // 错卦：地山谦（上坤下艮）
    expect(chart.oppositeHexagram.upperNajia.stems.map((s) => s.name)).toEqual(["乙", "癸"]);
    expect(chart.oppositeHexagram.lowerNajia.stems.map((s) => s.name)).toEqual(["丙"]);

    // 八卦的先后天数
    const qian = trigramFromMeihuaNumber(1);
    expect(qian.xiantianNumber).toBe(1);
    expect(qian.houtianNumber).toBe(6);
    const dui = trigramFromMeihuaNumber(2);
    expect(dui.xiantianNumber).toBe(2);
    expect(dui.houtianNumber).toBe(7);
  });

  test("爻序自下而上组合本卦", () => {
    const chart = qiGuaByTrigrams({ upper: "乾", lower: "兑", movingLine: 4 });
    expect(chart.mainHexagram.lines).toEqual(["yang", "yang", "yin", "yang", "yang", "yang"]);
  });

  test("直接起盘兼容旧拼音输入，但输出仍为中文卦名", () => {
    const chart = qiGuaByTrigrams({ upper: "qian", lower: "dui", movingLine: 4 });
    expect(chart.mainHexagram.upper).toBe("乾");
    expect(chart.mainHexagram.lower).toBe("兑");
    expect(chart.mainHexagram.upperTrigram.key).toBe("乾");
    expect(chart.mainHexagram.lowerTrigram.key).toBe("兑");
  });

  test("数值化起卦来源只影响 source 元信息", () => {
    const methods = ["number", "word", "sound", "object", "direction", "external"] as const;
    for (const method of methods) {
      const chart = qiGuaByCounts({ method, upper: 9, lower: 10, moving: 10, label: "测试" });
      expect(chart.source.method).toBe(method);
      expect(chart.mainHexagram.fullName).toBe("天泽履");
      expect(chart.changedHexagram.fullName).toBe("风泽中孚");
      expect(chart.source).toHaveProperty("label", "测试");
    }
  });

  test("不传 moving 时使用 upper + lower 取动爻", () => {
    const chart = qiGuaByCounts({ method: "number", upper: 1, lower: 2 });
    expect(chart.mainHexagram.fullName).toBe("天泽履");
    expect(chart.movingLine).toBe(3);
  });
});

describe("输入校验", () => {
  test("数值化起卦拒绝非正整数", () => {
    expect(() => qiGuaByCounts({ method: "number", upper: 0, lower: 1 })).toThrow(/正整数/);
    expect(() => qiGuaByCounts({ method: "number", upper: 1.5, lower: 1 })).toThrow(/正整数/);
  });

  test("直接起盘拒绝非法动爻", () => {
    expect(() => qiGuaByTrigrams({ upper: "乾", lower: "兑", movingLine: 7 as never })).toThrow(/1 到 6/);
  });
});
