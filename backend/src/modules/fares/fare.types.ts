// classCode instead of classId that means we have to generate sql query and join it with classes table too
export interface FareRow {
  id: string;
  classCode: string;
  multiplierPct: number;
  isActive: boolean;
}

export interface SetFareInput {
  multiplierPct: number;
  isActive?: boolean;
}

// needed for calculation
export interface FareContext {
  distanceKm: number;
  classCode: string;
  multiplierPct: number;
}

export interface FareLine {
  rule: string;
  description: string;
  amountValue: number;
}

export interface FareBreakdown {
  distanceKm: number;
  lines: FareLine[];
  totalAmount: number;
}

// output of api
export interface FareQuote {
  trainNumber: string;
  classCode: string;
  fromStation: string;
  toStation: string;
  distanceKm: number;
  lines: (FareLine & { amount: string })[];
  totalAmount: number;
  total: string;
}

// dependencies
export interface IFareRepository {
  listActive(): Promise<FareRow[]>;
  findClassByCode(classCode: string): Promise<FareRow | null>;
  upsert(
    classId: string,
    multiplierPct: number,
    isActive: boolean,
  ): Promise<FareRow>;
}

export interface ITrainLookup {
  getTrain(number: string): Promise<{
    number: string;
    stops: { seq: number; stationCode: string; distanceKm: number }[];
  }>;
}

export interface IClassLookup {
  getClassByCodes(code: string[]): Promise<{ id: string; code: string }[]>;
}

export interface ICoachLookup {
  getCoaches(
    trainNumber: string,
  ): Promise<{ summary: { classCode: string }[] }>;
}

export interface IFareLookup {
  quote(
    trainNumber: string,
    fromCode: string,
    toCode: string,
    classCode: string,
  ): Promise<FareQuote>;
}
