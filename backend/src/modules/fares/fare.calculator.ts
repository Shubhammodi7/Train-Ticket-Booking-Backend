import { FareRule } from "./fare.rules";
import { FareBreakdown, FareContext, FareLine } from "./fare.types";

export class FareCalculator {
  constructor(private readonly rules: FareRule[]) {}

  calculate(ctx: FareContext): FareBreakdown {
    let running = 0;
    const lines: FareLine[] = [];

    for (const rule of this.rules) {
      const { amountValue, description } = rule.apply(running, ctx);

      running += amountValue;
      lines.push({ rule: rule.name, description, amountValue });
    }

    return { distanceKm: ctx.distanceKm, lines, totalAmount: running };
  }
}
