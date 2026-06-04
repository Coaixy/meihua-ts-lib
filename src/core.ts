import { LunarHour, SolarTime, type SixtyCycle } from "tyme4ts";
import {
  EARTH_BRANCH_BY_KEY,
  EARTH_BRANCH_BY_NAME,
  ELEMENT_BY_KEY,
  HEAVENLY_STEM_BY_KEY,
  HEAVENLY_STEM_BY_NAME,
  HEXAGRAM_BY_TRIGRAMS,
  TRIGRAM_PINYIN_ALIAS,
  TRIGRAM_BY_KEY,
  TRIGRAM_BY_LINES,
  TRIGRAM_BY_MEIHUA_NUMBER,
  type EarthBranchInfo,
  type EarthBranchKey,
  type ElementKey,
  type HeavenlyStemInfo,
  type HeavenlyStemKey,
  type LineValue,
  type MeihuaNumber,
  type MovingLine,
  type TrigramInfo,
  type TrigramInputKey,
  type TrigramNajia,
} from "./constants";
import type {
  CountQiGuaInput,
  CalendarTimeInfo,
  ElementRelation,
  GanZhiInfo,
  HexagramResult,
  MeihuaChart,
  NajiaInfo,
  QiGuaSource,
  TimeQiGuaInput,
  TimeQiGuaNumbers,
  TrigramQiGuaInput,
  TrigramRole,
} from "./types";

const GENERATES: Record<ElementKey, ElementKey> = {
  wood: "fire",
  fire: "earth",
  earth: "metal",
  metal: "water",
  water: "wood",
};

const CONTROLS: Record<ElementKey, ElementKey> = {
  wood: "earth",
  earth: "water",
  water: "fire",
  fire: "metal",
  metal: "wood",
};

/** 根据传统梅花年月日时公式起卦。 */
export function qiGuaByTime(input: TimeQiGuaInput): MeihuaChart {
  const { lunarHour, time } = createTimeContext(input);
  const lunarDay = lunarHour.getLunarDay();
  const lunarMonth = lunarDay.getLunarMonth();
  const yearBranch = getEarthBranchByName(lunarDay.getYearSixtyCycle().getEarthBranch().getName());
  const hourBranch = getEarthBranchByName(lunarHour.getSixtyCycle().getEarthBranch().getName());
  const lunarMonthNumber = Math.abs(lunarMonth.getMonthWithLeap());
  const numbers: TimeQiGuaNumbers = {
    year: yearBranch.number,
    month: lunarMonthNumber,
    day: lunarDay.getDay(),
    hour: hourBranch.number,
  };
  const upperTotal = numbers.year + numbers.month + numbers.day;
  const lowerTotal = upperTotal + numbers.hour;
  const source: QiGuaSource = {
    method: "time",
    calendar: input.calendar,
    numbers,
    yearBranch,
    hourBranch,
    lunar: {
      year: lunarMonth.getLunarYear().getYear(),
      month: lunarMonthNumber,
      day: lunarDay.getDay(),
      leapMonth: lunarMonth.isLeap(),
    },
  };

  return buildChart(
    trigramFromMeihuaNumber(normalizeModulo(upperTotal, 8) as MeihuaNumber),
    trigramFromMeihuaNumber(normalizeModulo(lowerTotal, 8) as MeihuaNumber),
    normalizeModulo(lowerTotal, 6) as MovingLine,
    source,
    time,
  );
}

/** 根据数值化输入起卦，适合报数、字数、声音、物数、方位外应等场景。 */
export function qiGuaByCounts(input: CountQiGuaInput): MeihuaChart {
  assertPositiveInteger(input.upper, "upper");
  assertPositiveInteger(input.lower, "lower");
  const moving = input.moving ?? input.upper + input.lower;
  assertPositiveInteger(moving, "moving");
  const source: QiGuaSource = {
    method: input.method,
    numbers: {
      upper: input.upper,
      lower: input.lower,
      moving,
    },
    ...(input.label === undefined ? {} : { label: input.label }),
  };

  return buildChart(
    trigramFromMeihuaNumber(normalizeModulo(input.upper, 8) as MeihuaNumber),
    trigramFromMeihuaNumber(normalizeModulo(input.lower, 8) as MeihuaNumber),
    normalizeModulo(moving, 6) as MovingLine,
    source,
  );
}

/** 根据已经确定的上下卦和动爻直接起盘。 */
export function qiGuaByTrigrams(input: TrigramQiGuaInput): MeihuaChart {
  const movingLine = validateMovingLine(input.movingLine);
  const source: QiGuaSource = {
    method: "trigram",
    ...(input.label === undefined ? {} : { label: input.label }),
  };

  return buildChart(getTrigram(input.upper), getTrigram(input.lower), movingLine, source);
}

/** 根据梅花八卦数取得八卦，余数归一应在调用前完成。 */
export function trigramFromMeihuaNumber(number: MeihuaNumber): TrigramInfo {
  const trigram = TRIGRAM_BY_MEIHUA_NUMBER.get(number);
  if (!trigram) {
    throw new RangeError(`梅花八卦数必须是 1 到 8，当前为 ${number}`);
  }
  return trigram;
}

/** 根据八卦键名取得八卦信息。 */
export function getTrigram(key: TrigramInputKey): TrigramInfo {
  const normalizedKey = normalizeTrigramKey(key);
  const trigram = TRIGRAM_BY_KEY.get(normalizedKey);
  if (!trigram) {
    throw new RangeError(`未知八卦键名：${key}`);
  }
  return trigram;
}

/** 按梅花取数规则归一余数，余数为 0 时返回 modulus。 */
export function normalizeModulo(value: number, modulus: 6 | 8): number {
  assertPositiveInteger(value, "value");
  const remainder = value % modulus;
  return remainder === 0 ? modulus : remainder;
}

function createLunarHour(input: TimeQiGuaInput): LunarHour {
  assertDateTimeParts(input);
  const minute = input.minute ?? 0;
  const second = input.second ?? 0;
  if (input.calendar === "solar") {
    return SolarTime.fromYmdHms(input.year, input.month, input.day, input.hour, minute, second).getLunarHour();
  }
  const month = input.leapMonth ? -input.month : input.month;
  return LunarHour.fromYmdHms(input.year, month, input.day, input.hour, minute, second);
}

function buildChart(
  upper: TrigramInfo,
  lower: TrigramInfo,
  movingLine: MovingLine,
  source: QiGuaSource,
  time?: CalendarTimeInfo,
): MeihuaChart {
  const mainHexagram = buildHexagram(upper, lower);
  const mutualHexagram = buildMutualHexagram(mainHexagram.lines);
  const changedHexagram = buildChangedHexagram(mainHexagram.lines, movingLine);
  const oppositeHexagram = buildOppositeHexagram(mainHexagram.lines);
  const reversedHexagram = buildReversedHexagram(mainHexagram.lines);
  const { body, use } = buildBodyUse(mainHexagram, movingLine);

  return {
    mainHexagram,
    mutualHexagram,
    changedHexagram,
    oppositeHexagram,
    reversedHexagram,
    movingLine,
    body,
    use,
    elementRelation: buildElementRelation(body.element, use.element),
    source,
    ...(time === undefined ? {} : { time }),
  };
}

function buildHexagram(upper: TrigramInfo, lower: TrigramInfo): HexagramResult {
  const info = HEXAGRAM_BY_TRIGRAMS.get(`${upper.key}:${lower.key}`);
  if (!info) {
    throw new Error(`缺少六十四卦数据：${upper.key}:${lower.key}`);
  }
  return {
    ...info,
    lines: [...lower.lines, ...upper.lines] as HexagramResult["lines"],
    upperTrigram: upper,
    lowerTrigram: lower,
    upperNajia: resolveNajia(upper.najia),
    lowerNajia: resolveNajia(lower.najia),
  };
}

function resolveNajia(najia: TrigramNajia): NajiaInfo {
  return {
    stems: najia.stems.map((key) => getHeavenlyStemByKey(key)),
    branches: najia.branches.map((key) => getEarthBranchByKey(key)),
  };
}

function buildHexagramFromLines(lines: readonly LineValue[]): HexagramResult {
  const normalizedLines = assertSixLines(lines);
  const lower = trigramFromLines(normalizedLines.slice(0, 3));
  const upper = trigramFromLines(normalizedLines.slice(3, 6));
  return buildHexagram(upper, lower);
}

function buildMutualHexagram(lines: HexagramResult["lines"]): HexagramResult {
  // 互卦下卦取二三四爻，上卦取三四五爻，爻序仍然自下而上。
  return buildHexagramFromLines([lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]]);
}

function buildChangedHexagram(lines: HexagramResult["lines"], movingLine: MovingLine): HexagramResult {
  const changed = [...lines] as LineValue[];
  const index = movingLine - 1;
  changed[index] = changed[index] === "yang" ? "yin" : "yang";
  return buildHexagramFromLines(changed);
}

function buildOppositeHexagram(lines: HexagramResult["lines"]): HexagramResult {
  // 错卦取本卦六爻全部阴阳互变。
  return buildHexagramFromLines(lines.map(flipLine));
}

function buildReversedHexagram(lines: HexagramResult["lines"]): HexagramResult {
  // 综卦取本卦六爻上下倒置。
  return buildHexagramFromLines([...lines].reverse());
}

function buildBodyUse(
  mainHexagram: HexagramResult,
  movingLine: MovingLine,
): { body: TrigramRole; use: TrigramRole } {
  const movingInLower = movingLine <= 3;
  const bodyTrigram = movingInLower ? mainHexagram.upperTrigram : mainHexagram.lowerTrigram;
  const useTrigram = movingInLower ? mainHexagram.lowerTrigram : mainHexagram.upperTrigram;
  return {
    body: {
      role: "body",
      position: movingInLower ? "upper" : "lower",
      trigram: bodyTrigram,
      element: bodyTrigram.element,
    },
    use: {
      role: "use",
      position: movingInLower ? "lower" : "upper",
      trigram: useTrigram,
      element: useTrigram.element,
    },
  };
}

function buildElementRelation(bodyElement: ElementKey, useElement: ElementKey): ElementRelation {
  assertKnownElement(bodyElement);
  assertKnownElement(useElement);
  if (bodyElement === useElement) {
    return { kind: "same", bodyElement, useElement };
  }
  if (GENERATES[useElement] === bodyElement) {
    return { kind: "useGeneratesBody", bodyElement, useElement };
  }
  if (GENERATES[bodyElement] === useElement) {
    return { kind: "bodyGeneratesUse", bodyElement, useElement };
  }
  if (CONTROLS[useElement] === bodyElement) {
    return { kind: "useControlsBody", bodyElement, useElement };
  }
  return { kind: "bodyControlsUse", bodyElement, useElement };
}

function trigramFromLines(lines: readonly LineValue[]): TrigramInfo {
  const normalizedLines = assertThreeLines(lines);
  const trigram = TRIGRAM_BY_LINES.get(normalizedLines.join(","));
  if (!trigram) {
    throw new Error(`无法由爻序识别八卦：${normalizedLines.join(",")}`);
  }
  return trigram;
}

function getEarthBranchByName(name: string): EarthBranchInfo {
  const branch = EARTH_BRANCH_BY_NAME.get(name);
  if (!branch) {
    throw new Error(`未知地支：${name}`);
  }
  return branch;
}

function normalizeTrigramKey(key: TrigramInputKey): TrigramInfo["key"] {
  if (key in TRIGRAM_PINYIN_ALIAS) {
    return TRIGRAM_PINYIN_ALIAS[key as keyof typeof TRIGRAM_PINYIN_ALIAS];
  }
  return key as TrigramInfo["key"];
}

function getEarthBranchByKey(key: EarthBranchKey): EarthBranchInfo {
  const branch = EARTH_BRANCH_BY_KEY.get(key);
  if (!branch) {
    throw new Error(`未知地支键名：${key}`);
  }
  return branch;
}

function getHeavenlyStemByName(name: string): HeavenlyStemInfo {
  const stem = HEAVENLY_STEM_BY_NAME.get(name);
  if (!stem) {
    throw new Error(`未知天干：${name}`);
  }
  return stem;
}

function getHeavenlyStemByKey(key: HeavenlyStemKey): HeavenlyStemInfo {
  const stem = HEAVENLY_STEM_BY_KEY.get(key);
  if (!stem) {
    throw new Error(`未知天干键名：${key}`);
  }
  return stem;
}

function createTimeContext(input: TimeQiGuaInput): { lunarHour: LunarHour; time: CalendarTimeInfo } {
  const lunarHour = createLunarHour(input);
  const solarTime = lunarHour.getSolarTime();
  const lunarDay = lunarHour.getLunarDay();
  const lunarMonth = lunarDay.getLunarMonth();
  const lunarMonthNumber = Math.abs(lunarMonth.getMonthWithLeap());
  const ganzhi = {
    year: buildGanZhiInfo(lunarHour.getYearSixtyCycle()),
    month: buildGanZhiInfo(lunarHour.getMonthSixtyCycle()),
    day: buildGanZhiInfo(lunarHour.getDaySixtyCycle()),
    hour: buildGanZhiInfo(lunarHour.getSixtyCycle()),
  };

  return {
    lunarHour,
    time: {
      solar: {
        year: solarTime.getYear(),
        month: solarTime.getMonth(),
        day: solarTime.getDay(),
        hour: solarTime.getHour(),
        minute: solarTime.getMinute(),
        second: solarTime.getSecond(),
        text: solarTime.toString(),
      },
      lunar: {
        year: lunarMonth.getLunarYear().getYear(),
        month: lunarMonthNumber,
        day: lunarDay.getDay(),
        hour: lunarHour.getHour(),
        minute: lunarHour.getMinute(),
        second: lunarHour.getSecond(),
        leapMonth: lunarMonth.isLeap(),
        text: lunarHour.toString(),
      },
      ganzhi,
      dayVoidBranches: ganzhi.day.voidBranches,
    },
  };
}

function buildGanZhiInfo(sixtyCycle: SixtyCycle): GanZhiInfo {
  return {
    name: sixtyCycle.getName(),
    heavenlyStem: getHeavenlyStemByName(sixtyCycle.getHeavenStem().getName()),
    earthBranch: getEarthBranchByName(sixtyCycle.getEarthBranch().getName()),
    voidBranches: sixtyCycle.getExtraEarthBranches().map((branch) => getEarthBranchByName(branch.getName())),
  };
}

function flipLine(line: LineValue): LineValue {
  return line === "yang" ? "yin" : "yang";
}

function validateMovingLine(value: number): MovingLine {
  if (!Number.isInteger(value) || value < 1 || value > 6) {
    throw new RangeError(`movingLine 必须是 1 到 6 的整数，当前为 ${value}`);
  }
  return value as MovingLine;
}

function assertPositiveInteger(value: number, name: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${name} 必须是正整数，当前为 ${value}`);
  }
}

function assertDateTimeParts(input: TimeQiGuaInput): void {
  assertPositiveInteger(input.year, "year");
  assertPositiveInteger(input.month, "month");
  assertPositiveInteger(input.day, "day");
  if (!Number.isInteger(input.hour) || input.hour < 0 || input.hour > 23) {
    throw new RangeError(`hour 必须是 0 到 23 的整数，当前为 ${input.hour}`);
  }
  const minute = input.minute ?? 0;
  const second = input.second ?? 0;
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new RangeError(`minute 必须是 0 到 59 的整数，当前为 ${minute}`);
  }
  if (!Number.isInteger(second) || second < 0 || second > 59) {
    throw new RangeError(`second 必须是 0 到 59 的整数，当前为 ${second}`);
  }
}

function assertKnownElement(element: ElementKey): void {
  if (!ELEMENT_BY_KEY.has(element)) {
    throw new Error(`未知五行：${element}`);
  }
}

function assertThreeLines(lines: readonly LineValue[]): readonly [LineValue, LineValue, LineValue] {
  if (lines.length !== 3 || lines.some((line) => line !== "yin" && line !== "yang")) {
    throw new Error("八卦必须由三个阴阳爻组成");
  }
  return lines as readonly [LineValue, LineValue, LineValue];
}

function assertSixLines(
  lines: readonly LineValue[],
): readonly [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue] {
  if (lines.length !== 6 || lines.some((line) => line !== "yin" && line !== "yang")) {
    throw new Error("六十四卦必须由六个阴阳爻组成");
  }
  return lines as readonly [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue];
}
