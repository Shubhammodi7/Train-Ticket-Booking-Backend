import { FareContext } from "./fare.types";

export const toRupees = (paise: number): string => (paise / 100).toFixed(2);

export interface FareRule {
  readonly name: string;

  apply(
    runningValue: number,
    ctx: FareContext,
  ): { amountValue: number; description: string };
}

export class DistanceChargeRule implements FareRule {
  readonly name = "DISTANCE";
  constructor(private readonly amountPerKm: number) {}

  apply(_running: number, ctx: FareContext) {
    return {
      amountValue: ctx.distanceKm * this.amountPerKm,
      description: `${ctx.distanceKm} km x Rs ${toRupees(this.amountPerKm)}/km`,
    };
  }
}

export class ClassMultiplierRule implements FareRule {
  readonly name = "CLASS";

  apply(running: number, ctx: FareContext) {
    return {
      amountValue: Math.round((running * (ctx.multiplierPct - 100)) / 100),
      description: `${ctx.classCode} class at ${ctx.multiplierPct}%`,
    };
  }
}

export class GstRule implements FareRule {
  readonly name = "GST";
  constructor(private readonly percent: number) {}

  apply(running: number) {
    return {
      amountValue: Math.round((running * this.percent) / 100),
      description: `GST ${this.percent}%`,
    };
  }
}
