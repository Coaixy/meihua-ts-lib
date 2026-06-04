import type {
  EarthBranchInfo,
  ElementKey,
  HeavenlyStemInfo,
  HexagramInfo,
  LineValue,
  MovingLine,
  TrigramInfo,
  TrigramInputKey,
} from "./constants";

/** 数值化起卦来源，仅记录来源，不改变取数算法。 */
export type CountQiGuaMethod =
  | "number"
  | "word"
  | "sound"
  | "object"
  | "direction"
  | "external";

/** 时间起卦输入，使用明确年月日时字段以避免 JS Date 时区歧义。 */
export type TimeQiGuaInput = SolarTimeQiGuaInput | LunarTimeQiGuaInput;

/** 公历时间起卦输入，会通过 tyme4ts 转为农历。 */
export interface SolarTimeQiGuaInput {
  /** 输入历法类型。 */
  readonly calendar: "solar";
  /** 公历年。 */
  readonly year: number;
  /** 公历月，1 到 12。 */
  readonly month: number;
  /** 公历日。 */
  readonly day: number;
  /** 本地小时，0 到 23。 */
  readonly hour: number;
  /** 本地分钟，默认 0。 */
  readonly minute?: number;
  /** 本地秒，默认 0。 */
  readonly second?: number;
}

/** 农历时间起卦输入，闰月通过 leapMonth 标记。 */
export interface LunarTimeQiGuaInput {
  /** 输入历法类型。 */
  readonly calendar: "lunar";
  /** 农历年。 */
  readonly year: number;
  /** 农历月，闰月仍填写正数月份。 */
  readonly month: number;
  /** 农历日。 */
  readonly day: number;
  /** 本地小时，0 到 23。 */
  readonly hour: number;
  /** 本地分钟，默认 0。 */
  readonly minute?: number;
  /** 本地秒，默认 0。 */
  readonly second?: number;
  /** 是否为闰月；起卦取数时闰月按同月数处理。 */
  readonly leapMonth?: boolean;
}

/** 数值化起卦输入，适合报数、字数、声音、物数、方位外应等方法。 */
export interface CountQiGuaInput {
  /** 起卦来源标签，仅用于结果追踪。 */
  readonly method: CountQiGuaMethod;
  /** 上卦取数，对 8 取余后映射八卦。 */
  readonly upper: number;
  /** 下卦取数，对 8 取余后映射八卦。 */
  readonly lower: number;
  /** 动爻取数；不传时使用 upper + lower。 */
  readonly moving?: number;
  /** 可选备注，例如原始报数或外应说明。 */
  readonly label?: string;
}

/** 直接按上下卦与动爻起盘的输入。 */
export interface TrigramQiGuaInput {
  /** 上卦键名，推荐直接传中文卦名；拼音仅作为兼容输入。 */
  readonly upper: TrigramInputKey;
  /** 下卦键名，推荐直接传中文卦名；拼音仅作为兼容输入。 */
  readonly lower: TrigramInputKey;
  /** 动爻，必须是 1 到 6，不再取余。 */
  readonly movingLine: MovingLine;
  /** 可选备注。 */
  readonly label?: string;
}

/** 时间起卦换算出的传统梅花取数。 */
export interface TimeQiGuaNumbers {
  /** 年支取数，子 1 至亥 12。 */
  readonly year: number;
  /** 农历月取数，闰月按同月数。 */
  readonly month: number;
  /** 农历日取数。 */
  readonly day: number;
  /** 时支取数，子 1 至亥 12。 */
  readonly hour: number;
}

/** 阳历时间信息，来自 tyme4ts 的公历换算结果。 */
export interface SolarDateTimeInfo {
  /** 公历年。 */
  readonly year: number;
  /** 公历月。 */
  readonly month: number;
  /** 公历日。 */
  readonly day: number;
  /** 小时。 */
  readonly hour: number;
  /** 分钟。 */
  readonly minute: number;
  /** 秒。 */
  readonly second: number;
  /** tyme4ts 的格式化文本。 */
  readonly text: string;
}

/** 农历时间信息，闰月用 leapMonth 标记。 */
export interface LunarDateTimeInfo {
  /** 农历年。 */
  readonly year: number;
  /** 农历月，闰月仍为正数。 */
  readonly month: number;
  /** 农历日。 */
  readonly day: number;
  /** 小时。 */
  readonly hour: number;
  /** 分钟。 */
  readonly minute: number;
  /** 秒。 */
  readonly second: number;
  /** 是否闰月。 */
  readonly leapMonth: boolean;
  /** tyme4ts 的格式化文本。 */
  readonly text: string;
}

/** 单柱干支信息，并附带该干支所在旬的旬空。 */
export interface GanZhiInfo {
  /** 干支名称，例如甲辰。 */
  readonly name: string;
  /** 天干信息。 */
  readonly heavenlyStem: HeavenlyStemInfo;
  /** 地支信息。 */
  readonly earthBranch: EarthBranchInfo;
  /** 该干支对应旬空。 */
  readonly voidBranches: readonly EarthBranchInfo[];
}

/** 年月日时四柱干支信息。 */
export interface FourPillarsInfo {
  /** 年柱。 */
  readonly year: GanZhiInfo;
  /** 月柱。 */
  readonly month: GanZhiInfo;
  /** 日柱。 */
  readonly day: GanZhiInfo;
  /** 时柱。 */
  readonly hour: GanZhiInfo;
}

/** 时间起卦附带的阳历、农历、干支与旬空信息。 */
export interface CalendarTimeInfo {
  /** 阳历时间。 */
  readonly solar: SolarDateTimeInfo;
  /** 农历时间。 */
  readonly lunar: LunarDateTimeInfo;
  /** 年月日时四柱干支，每柱各带对应旬空。 */
  readonly ganzhi: FourPillarsInfo;
  /** 日柱旬空，排盘中最常用，等同于 ganzhi.day.voidBranches。 */
  readonly dayVoidBranches: readonly EarthBranchInfo[];
}

/** 起卦来源信息，用于追踪结果由哪类输入产生。 */
export type QiGuaSource =
  | {
      /** 起卦来源类型。 */
      readonly method: "time";
      /** 输入历法类型。 */
      readonly calendar: "solar" | "lunar";
      /** 传统梅花年月日时取数。 */
      readonly numbers: TimeQiGuaNumbers;
      /** 年支。 */
      readonly yearBranch: EarthBranchInfo;
      /** 时支。 */
      readonly hourBranch: EarthBranchInfo;
      /** 农历年月日信息。 */
      readonly lunar: {
        readonly year: number;
        readonly month: number;
        readonly day: number;
        readonly leapMonth: boolean;
      };
    }
  | {
      /** 起卦来源类型。 */
      readonly method: CountQiGuaMethod;
      /** 上下卦与动爻原始取数。 */
      readonly numbers: {
        readonly upper: number;
        readonly lower: number;
        readonly moving: number;
      };
      /** 可选备注。 */
      readonly label?: string;
    }
  | {
      /** 起卦来源类型。 */
      readonly method: "trigram";
      /** 可选备注。 */
      readonly label?: string;
    };

/** 八卦纳甲与纳支信息，已解析为完整对象。 */
export interface NajiaInfo {
  /** 纳甲天干。 */
  readonly stems: readonly HeavenlyStemInfo[];
  /** 纳支地支（九宫方位）。 */
  readonly branches: readonly EarthBranchInfo[];
}

/** 带有完整八卦对象的六十四卦结果。 */
export interface HexagramResult extends HexagramInfo {
  /** 自下而上的六爻。 */
  readonly lines: readonly [LineValue, LineValue, LineValue, LineValue, LineValue, LineValue];
  /** 上卦完整信息。 */
  readonly upperTrigram: TrigramInfo;
  /** 下卦完整信息。 */
  readonly lowerTrigram: TrigramInfo;
  /** 上卦纳甲与纳支。 */
  readonly upperNajia: NajiaInfo;
  /** 下卦纳甲与纳支。 */
  readonly lowerNajia: NajiaInfo;
}

/** 体卦或用卦信息。 */
export interface TrigramRole {
  /** 角色。 */
  readonly role: "body" | "use";
  /** 位于本卦的上卦或下卦。 */
  readonly position: "upper" | "lower";
  /** 八卦信息。 */
  readonly trigram: TrigramInfo;
  /** 该卦五行。 */
  readonly element: ElementKey;
}

/** 体用五行关系类型，只表达关系，不输出吉凶断语。 */
export type ElementRelationKind =
  | "same"
  | "useGeneratesBody"
  | "bodyGeneratesUse"
  | "useControlsBody"
  | "bodyControlsUse";

/** 体用五行关系。 */
export interface ElementRelation {
  /** 关系类型。 */
  readonly kind: ElementRelationKind;
  /** 体卦五行。 */
  readonly bodyElement: ElementKey;
  /** 用卦五行。 */
  readonly useElement: ElementKey;
}

/** 梅花易数 v1 排盘结果。 */
export interface MeihuaChart {
  /** 本卦。 */
  readonly mainHexagram: HexagramResult;
  /** 互卦。 */
  readonly mutualHexagram: HexagramResult;
  /** 变卦。 */
  readonly changedHexagram: HexagramResult;
  /** 错卦，也叫旁通卦，由本卦六爻全部阴阳互变而来。 */
  readonly oppositeHexagram: HexagramResult;
  /** 综卦，由本卦六爻上下倒置而来。 */
  readonly reversedHexagram: HexagramResult;
  /** 动爻，1 为初爻，6 为上爻。 */
  readonly movingLine: MovingLine;
  /** 体卦。 */
  readonly body: TrigramRole;
  /** 用卦。 */
  readonly use: TrigramRole;
  /** 体用五行关系。 */
  readonly elementRelation: ElementRelation;
  /** 起卦来源信息。 */
  readonly source: QiGuaSource;
  /** 时间起卦附带的阳历、农历、干支与旬空信息。 */
  readonly time?: CalendarTimeInfo;
}
