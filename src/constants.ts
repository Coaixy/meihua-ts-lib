/** 五行键名，用于在代码里稳定表达木火土金水。 */
export type ElementKey = "wood" | "fire" | "earth" | "metal" | "water";

/** 阴阳爻值，数组中始终按自下而上的爻序存放。 */
export type LineValue = "yin" | "yang";

/** 八卦键名，直接使用中文卦名，保证排盘输出符合术数语境。 */
export type TrigramKey =
  | "乾"
  | "兑"
  | "离"
  | "震"
  | "巽"
  | "坎"
  | "艮"
  | "坤";

/** 八卦拼音别名，用于兼容早期调用输入；排盘结果不会输出这些值。 */
export type TrigramPinyinKey =
  | "qian"
  | "dui"
  | "li"
  | "zhen"
  | "xun"
  | "kan"
  | "gen"
  | "kun";

/** 可作为输入的八卦键名，输出会统一归一为中文卦名。 */
export type TrigramInputKey = TrigramKey | TrigramPinyinKey;

/** 梅花易数八卦数，余数为 0 时归为 8。 */
export type MeihuaNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** 后天八卦数，按洛书九宫排布，5 居中宫不配卦。 */
export type HoutianNumber = 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9;

/** 动爻序号，始终从初爻到上爻表示为 1 到 6。 */
export type MovingLine = 1 | 2 | 3 | 4 | 5 | 6;

/** 天干键名。 */
export type HeavenlyStemKey =
  | "jia"
  | "yi"
  | "bing"
  | "ding"
  | "wu"
  | "ji"
  | "geng"
  | "xin"
  | "ren"
  | "gui";

/** 地支键名。 */
export type EarthBranchKey =
  | "zi"
  | "chou"
  | "yin"
  | "mao"
  | "chen"
  | "si"
  | "wu"
  | "wei"
  | "shen"
  | "you"
  | "xu"
  | "hai";

/** 五行基础信息。 */
export interface ElementInfo {
  /** 代码中使用的稳定键名。 */
  readonly key: ElementKey;
  /** 中文名称。 */
  readonly name: string;
}

/**
 * 纳甲与九宫纳支信息。
 *
 * 纳甲（天干）按京房八宫体系：乾纳甲壬、坤纳乙癸，余各纳一干。
 * 纳支（地支）按后天八卦九宫方位：
 *   四正宫（坎震离兑）各配其所在一支；
 *   四隅宫（乾坤艮巽）各配所在两支（如乾居西北六宫配戌亥）。
 */
export interface TrigramNajia {
  /** 纳甲天干键名数组。 */
  readonly stems: readonly HeavenlyStemKey[];
  /** 纳支地支键名数组（九宫方位）。 */
  readonly branches: readonly EarthBranchKey[];
}

/** 八卦基础信息。 */
export interface TrigramInfo {
  /** 代码中使用的稳定键名。 */
  readonly key: TrigramKey;
  /** 中文卦名。 */
  readonly name: string;
  /** 八卦取象名，例如乾为天。 */
  readonly nature: string;
  /** 梅花易数常用八卦数，与先天八卦数同值。 */
  readonly meihuaNumber: MeihuaNumber;
  /** 先天八卦数，乾一兑二离三震四巽五坎六艮七坤八。 */
  readonly xiantianNumber: MeihuaNumber;
  /** 后天八卦数，按洛书九宫，坎一坤二震三巽四乾六兑七艮八离九。 */
  readonly houtianNumber: HoutianNumber;
  /** 八卦五行。 */
  readonly element: ElementKey;
  /** 自下而上的三爻。 */
  readonly lines: readonly [LineValue, LineValue, LineValue];
  /** 纳甲（天干）与纳支（九宫方位）。 */
  readonly najia: TrigramNajia;
}

/** 天干基础信息。 */
export interface HeavenlyStemInfo {
  /** 代码中使用的稳定键名。 */
  readonly key: HeavenlyStemKey;
  /** 中文名称。 */
  readonly name: string;
  /** 从 1 开始的传统顺序。 */
  readonly number: number;
  /** 天干五行。 */
  readonly element: ElementKey;
  /** 阴阳属性。 */
  readonly yinYang: "yang" | "yin";
}

/** 地支基础信息。 */
export interface EarthBranchInfo {
  /** 代码中使用的稳定键名。 */
  readonly key: EarthBranchKey;
  /** 中文名称。 */
  readonly name: string;
  /** 从 1 开始的传统顺序，也是梅花时间起卦取数。 */
  readonly number: number;
  /** 地支五行。 */
  readonly element: ElementKey;
  /** 阴阳属性。 */
  readonly yinYang: "yang" | "yin";
}

/** 六十四卦基础信息。 */
export interface HexagramInfo {
  /** 文王卦序。 */
  readonly kingWenNumber: number;
  /** 单字或常用短名，例如履、中孚。 */
  readonly name: string;
  /** 完整卦名，例如天泽履。 */
  readonly fullName: string;
  /** 上卦。 */
  readonly upper: TrigramKey;
  /** 下卦。 */
  readonly lower: TrigramKey;
}

/** 五行常量。 */
export const ELEMENTS: readonly ElementInfo[] = [
  { key: "wood", name: "木" },
  { key: "fire", name: "火" },
  { key: "earth", name: "土" },
  { key: "metal", name: "金" },
  { key: "water", name: "水" },
] as const;

/** 八卦常量，三爻数组全部自下而上；纳甲按京房八宫体系，纳支按后天九宫方位。 */
export const TRIGRAMS: readonly TrigramInfo[] = [
  {
    key: "乾",
    name: "乾",
    nature: "天",
    meihuaNumber: 1,
    xiantianNumber: 1,
    houtianNumber: 6,
    element: "metal",
    lines: ["yang", "yang", "yang"],
    najia: { stems: ["jia", "ren"], branches: ["xu", "hai"] },
  },
  {
    key: "兑",
    name: "兑",
    nature: "泽",
    meihuaNumber: 2,
    xiantianNumber: 2,
    houtianNumber: 7,
    element: "metal",
    lines: ["yang", "yang", "yin"],
    najia: { stems: ["ding"], branches: ["you"] },
  },
  {
    key: "离",
    name: "离",
    nature: "火",
    meihuaNumber: 3,
    xiantianNumber: 3,
    houtianNumber: 9,
    element: "fire",
    lines: ["yang", "yin", "yang"],
    najia: { stems: ["ji"], branches: ["wu"] },
  },
  {
    key: "震",
    name: "震",
    nature: "雷",
    meihuaNumber: 4,
    xiantianNumber: 4,
    houtianNumber: 3,
    element: "wood",
    lines: ["yang", "yin", "yin"],
    najia: { stems: ["geng"], branches: ["mao"] },
  },
  {
    key: "巽",
    name: "巽",
    nature: "风",
    meihuaNumber: 5,
    xiantianNumber: 5,
    houtianNumber: 4,
    element: "wood",
    lines: ["yin", "yang", "yang"],
    najia: { stems: ["xin"], branches: ["chen", "si"] },
  },
  {
    key: "坎",
    name: "坎",
    nature: "水",
    meihuaNumber: 6,
    xiantianNumber: 6,
    houtianNumber: 1,
    element: "water",
    lines: ["yin", "yang", "yin"],
    najia: { stems: ["wu"], branches: ["zi"] },
  },
  {
    key: "艮",
    name: "艮",
    nature: "山",
    meihuaNumber: 7,
    xiantianNumber: 7,
    houtianNumber: 8,
    element: "earth",
    lines: ["yin", "yin", "yang"],
    najia: { stems: ["bing"], branches: ["chou", "yin"] },
  },
  {
    key: "坤",
    name: "坤",
    nature: "地",
    meihuaNumber: 8,
    xiantianNumber: 8,
    houtianNumber: 2,
    element: "earth",
    lines: ["yin", "yin", "yin"],
    najia: { stems: ["yi", "gui"], branches: ["wei", "shen"] },
  },
] as const;

/** 天干常量。 */
export const HEAVENLY_STEMS: readonly HeavenlyStemInfo[] = [
  { key: "jia", name: "甲", number: 1, element: "wood", yinYang: "yang" },
  { key: "yi", name: "乙", number: 2, element: "wood", yinYang: "yin" },
  { key: "bing", name: "丙", number: 3, element: "fire", yinYang: "yang" },
  { key: "ding", name: "丁", number: 4, element: "fire", yinYang: "yin" },
  { key: "wu", name: "戊", number: 5, element: "earth", yinYang: "yang" },
  { key: "ji", name: "己", number: 6, element: "earth", yinYang: "yin" },
  { key: "geng", name: "庚", number: 7, element: "metal", yinYang: "yang" },
  { key: "xin", name: "辛", number: 8, element: "metal", yinYang: "yin" },
  { key: "ren", name: "壬", number: 9, element: "water", yinYang: "yang" },
  { key: "gui", name: "癸", number: 10, element: "water", yinYang: "yin" },
] as const;

/** 地支常量，number 字段用于时间起卦。 */
export const EARTH_BRANCHES: readonly EarthBranchInfo[] = [
  { key: "zi", name: "子", number: 1, element: "water", yinYang: "yang" },
  { key: "chou", name: "丑", number: 2, element: "earth", yinYang: "yin" },
  { key: "yin", name: "寅", number: 3, element: "wood", yinYang: "yang" },
  { key: "mao", name: "卯", number: 4, element: "wood", yinYang: "yin" },
  { key: "chen", name: "辰", number: 5, element: "earth", yinYang: "yang" },
  { key: "si", name: "巳", number: 6, element: "fire", yinYang: "yin" },
  { key: "wu", name: "午", number: 7, element: "fire", yinYang: "yang" },
  { key: "wei", name: "未", number: 8, element: "earth", yinYang: "yin" },
  { key: "shen", name: "申", number: 9, element: "metal", yinYang: "yang" },
  { key: "you", name: "酉", number: 10, element: "metal", yinYang: "yin" },
  { key: "xu", name: "戌", number: 11, element: "earth", yinYang: "yang" },
  { key: "hai", name: "亥", number: 12, element: "water", yinYang: "yin" },
] as const;

const HEXAGRAM_ROWS: readonly HexagramInfo[] = [
  { upper: "乾", lower: "乾", kingWenNumber: 1, name: "乾", fullName: "乾为天" },
  { upper: "坤", lower: "坤", kingWenNumber: 2, name: "坤", fullName: "坤为地" },
  { upper: "坎", lower: "震", kingWenNumber: 3, name: "屯", fullName: "水雷屯" },
  { upper: "艮", lower: "坎", kingWenNumber: 4, name: "蒙", fullName: "山水蒙" },
  { upper: "坎", lower: "乾", kingWenNumber: 5, name: "需", fullName: "水天需" },
  { upper: "乾", lower: "坎", kingWenNumber: 6, name: "讼", fullName: "天水讼" },
  { upper: "坤", lower: "坎", kingWenNumber: 7, name: "师", fullName: "地水师" },
  { upper: "坎", lower: "坤", kingWenNumber: 8, name: "比", fullName: "水地比" },
  { upper: "巽", lower: "乾", kingWenNumber: 9, name: "小畜", fullName: "风天小畜" },
  { upper: "乾", lower: "兑", kingWenNumber: 10, name: "履", fullName: "天泽履" },
  { upper: "坤", lower: "乾", kingWenNumber: 11, name: "泰", fullName: "地天泰" },
  { upper: "乾", lower: "坤", kingWenNumber: 12, name: "否", fullName: "天地否" },
  { upper: "乾", lower: "离", kingWenNumber: 13, name: "同人", fullName: "天火同人" },
  { upper: "离", lower: "乾", kingWenNumber: 14, name: "大有", fullName: "火天大有" },
  { upper: "坤", lower: "艮", kingWenNumber: 15, name: "谦", fullName: "地山谦" },
  { upper: "震", lower: "坤", kingWenNumber: 16, name: "豫", fullName: "雷地豫" },
  { upper: "兑", lower: "震", kingWenNumber: 17, name: "随", fullName: "泽雷随" },
  { upper: "艮", lower: "巽", kingWenNumber: 18, name: "蛊", fullName: "山风蛊" },
  { upper: "坤", lower: "兑", kingWenNumber: 19, name: "临", fullName: "地泽临" },
  { upper: "巽", lower: "坤", kingWenNumber: 20, name: "观", fullName: "风地观" },
  { upper: "离", lower: "震", kingWenNumber: 21, name: "噬嗑", fullName: "火雷噬嗑" },
  { upper: "艮", lower: "离", kingWenNumber: 22, name: "贲", fullName: "山火贲" },
  { upper: "艮", lower: "坤", kingWenNumber: 23, name: "剥", fullName: "山地剥" },
  { upper: "坤", lower: "震", kingWenNumber: 24, name: "复", fullName: "地雷复" },
  { upper: "乾", lower: "震", kingWenNumber: 25, name: "无妄", fullName: "天雷无妄" },
  { upper: "艮", lower: "乾", kingWenNumber: 26, name: "大畜", fullName: "山天大畜" },
  { upper: "艮", lower: "震", kingWenNumber: 27, name: "颐", fullName: "山雷颐" },
  { upper: "兑", lower: "巽", kingWenNumber: 28, name: "大过", fullName: "泽风大过" },
  { upper: "坎", lower: "坎", kingWenNumber: 29, name: "坎", fullName: "坎为水" },
  { upper: "离", lower: "离", kingWenNumber: 30, name: "离", fullName: "离为火" },
  { upper: "兑", lower: "艮", kingWenNumber: 31, name: "咸", fullName: "泽山咸" },
  { upper: "震", lower: "巽", kingWenNumber: 32, name: "恒", fullName: "雷风恒" },
  { upper: "乾", lower: "艮", kingWenNumber: 33, name: "遁", fullName: "天山遁" },
  { upper: "震", lower: "乾", kingWenNumber: 34, name: "大壮", fullName: "雷天大壮" },
  { upper: "离", lower: "坤", kingWenNumber: 35, name: "晋", fullName: "火地晋" },
  { upper: "坤", lower: "离", kingWenNumber: 36, name: "明夷", fullName: "地火明夷" },
  { upper: "巽", lower: "离", kingWenNumber: 37, name: "家人", fullName: "风火家人" },
  { upper: "离", lower: "兑", kingWenNumber: 38, name: "睽", fullName: "火泽睽" },
  { upper: "坎", lower: "艮", kingWenNumber: 39, name: "蹇", fullName: "水山蹇" },
  { upper: "震", lower: "坎", kingWenNumber: 40, name: "解", fullName: "雷水解" },
  { upper: "艮", lower: "兑", kingWenNumber: 41, name: "损", fullName: "山泽损" },
  { upper: "巽", lower: "震", kingWenNumber: 42, name: "益", fullName: "风雷益" },
  { upper: "兑", lower: "乾", kingWenNumber: 43, name: "夬", fullName: "泽天夬" },
  { upper: "乾", lower: "巽", kingWenNumber: 44, name: "姤", fullName: "天风姤" },
  { upper: "兑", lower: "坤", kingWenNumber: 45, name: "萃", fullName: "泽地萃" },
  { upper: "坤", lower: "巽", kingWenNumber: 46, name: "升", fullName: "地风升" },
  { upper: "兑", lower: "坎", kingWenNumber: 47, name: "困", fullName: "泽水困" },
  { upper: "坎", lower: "巽", kingWenNumber: 48, name: "井", fullName: "水风井" },
  { upper: "兑", lower: "离", kingWenNumber: 49, name: "革", fullName: "泽火革" },
  { upper: "离", lower: "巽", kingWenNumber: 50, name: "鼎", fullName: "火风鼎" },
  { upper: "震", lower: "震", kingWenNumber: 51, name: "震", fullName: "震为雷" },
  { upper: "艮", lower: "艮", kingWenNumber: 52, name: "艮", fullName: "艮为山" },
  { upper: "巽", lower: "艮", kingWenNumber: 53, name: "渐", fullName: "风山渐" },
  { upper: "震", lower: "兑", kingWenNumber: 54, name: "归妹", fullName: "雷泽归妹" },
  { upper: "震", lower: "离", kingWenNumber: 55, name: "丰", fullName: "雷火丰" },
  { upper: "离", lower: "艮", kingWenNumber: 56, name: "旅", fullName: "火山旅" },
  { upper: "巽", lower: "巽", kingWenNumber: 57, name: "巽", fullName: "巽为风" },
  { upper: "兑", lower: "兑", kingWenNumber: 58, name: "兑", fullName: "兑为泽" },
  { upper: "巽", lower: "坎", kingWenNumber: 59, name: "涣", fullName: "风水涣" },
  { upper: "坎", lower: "兑", kingWenNumber: 60, name: "节", fullName: "水泽节" },
  { upper: "巽", lower: "兑", kingWenNumber: 61, name: "中孚", fullName: "风泽中孚" },
  { upper: "震", lower: "艮", kingWenNumber: 62, name: "小过", fullName: "雷山小过" },
  { upper: "坎", lower: "离", kingWenNumber: 63, name: "既济", fullName: "水火既济" },
  { upper: "离", lower: "坎", kingWenNumber: 64, name: "未济", fullName: "火水未济" },
] as const;

/** 六十四卦常量。 */
export const HEXAGRAMS: readonly HexagramInfo[] = HEXAGRAM_ROWS;

export const ELEMENT_BY_KEY = new Map(ELEMENTS.map((element) => [element.key, element]));
export const TRIGRAM_BY_KEY = new Map(TRIGRAMS.map((trigram) => [trigram.key, trigram]));
export const TRIGRAM_PINYIN_ALIAS: Readonly<Record<TrigramPinyinKey, TrigramKey>> = {
  qian: "乾",
  dui: "兑",
  li: "离",
  zhen: "震",
  xun: "巽",
  kan: "坎",
  gen: "艮",
  kun: "坤",
};
export const TRIGRAM_BY_MEIHUA_NUMBER = new Map(
  TRIGRAMS.map((trigram) => [trigram.meihuaNumber, trigram]),
);
export const TRIGRAM_BY_LINES = new Map(
  TRIGRAMS.map((trigram) => [trigram.lines.join(","), trigram]),
);
export const EARTH_BRANCH_BY_NAME = new Map(
  EARTH_BRANCHES.map((branch) => [branch.name, branch]),
);
export const EARTH_BRANCH_BY_KEY = new Map(
  EARTH_BRANCHES.map((branch) => [branch.key, branch]),
);
export const HEAVENLY_STEM_BY_NAME = new Map(
  HEAVENLY_STEMS.map((stem) => [stem.name, stem]),
);
export const HEAVENLY_STEM_BY_KEY = new Map(
  HEAVENLY_STEMS.map((stem) => [stem.key, stem]),
);
export const HEXAGRAM_BY_TRIGRAMS = new Map(
  HEXAGRAMS.map((hexagram) => [`${hexagram.upper}:${hexagram.lower}`, hexagram]),
);
