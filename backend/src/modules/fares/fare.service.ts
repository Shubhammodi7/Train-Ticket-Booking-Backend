import { BadRequestError, NotFoundError } from "../../common/errors/http-error";
import { FareCalculator } from "./fare.calculator";
import { toRupees } from "./fare.rules";
import {
  FareQuote,
  FareRow,
  IClassLookup,
  ICoachLookup,
  IFareLookup,
  IFareRepository,
  ITrainLookup,
  SetFareInput,
} from "./fare.types";

export class FareService implements IFareLookup {
  constructor(
    private readonly repo: IFareRepository,
    private readonly trains: ITrainLookup,
    private readonly classes: IClassLookup,
    private readonly coaches: ICoachLookup,
    private readonly calculator: FareCalculator,
  ) {}

  listFares(): Promise<FareRow[]> {
    return this.repo.listActive();
  }

  async getFare(classCode: string): Promise<FareRow> {
    const fare = await this.repo.findClassByCode(classCode.toUpperCase());
    if (!fare)
      throw new NotFoundError(
        `No fare rule for class ${classCode.toUpperCase()}`,
      );

    return fare;
  }

  async setMultiplier(classCode: string, dto: SetFareInput): Promise<FareRow> {
    const [cls] = await this.classes.getClassByCodes([classCode]);

    return this.repo.upsert(cls.id, dto.multiplierPct, dto.isActive ?? true);
  }

  async quote(
    trainNumber: string,
    fromCode: string,
    toCode: string,
    classCode: string,
  ): Promise<FareQuote> {
    const from = fromCode.toUpperCase();
    const to = toCode.toUpperCase();
    const code = classCode.toUpperCase();

    const train = await this.trains.getTrain(trainNumber);

    const fromStop = train.stops.find((s) => s.stationCode == from);
    const toStop = train.stops.find((s) => s.stationCode == to);

    if (!fromStop || !toStop) {
      const missing: string[] = [];
      if (!fromStop) missing.push(from);
      if (!toStop) missing.push(to);

      const missingList = missing.join(", ");

      throw new BadRequestError(
        `Train ${train.number} does not stop at ${missingList}`,
      );
    }

    if (fromStop.seq >= toStop.seq) {
      throw new BadRequestError(
        "The destination must come after the origin on this train's route",
      );
    }

    const { summary } = await this.coaches.getCoaches(trainNumber);
    if (!summary.some((s) => s.classCode == code)) {
      throw new BadRequestError(`Train ${train.number} has no ${code} coaches`);
    }

    const fare = await this.getFare(code);
    const breakdown = this.calculator.calculate({
      distanceKm: toStop.distanceKm - fromStop.distanceKm,
      classCode: code,
      multiplierPct: fare.multiplierPct,
    });

    return {
      trainNumber: train.number,
      classCode: code,
      fromStation: from,
      toStation: to,
      distanceKm: breakdown.distanceKm,
      lines: breakdown.lines.map((l) => ({
        ...l,
        amount: toRupees(l.amountValue),
      })),
      totalAmount: breakdown.totalAmount,
      total: toRupees(breakdown.totalAmount),
    };
  }
}
