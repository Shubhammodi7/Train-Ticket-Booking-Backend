import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../common/errors/http-error";
import { addDays, todayIST } from "../../common/utils/date";
import {
  ChangeableStatus,
  generateRunsInput,
  GenerateRunsResult,
  ICoachLookup,
  IRunLookup,
  IRunRepository,
  IScheduleLookup,
  ITrainLookup,
  RunView,
  TrainRun,
} from "./run.types";

const DEFAULT_DAYS = 60;
const MAX_DAYS = 90;
const MAX_ADVANCE_DAYS = 365;

export class RunService implements IRunLookup {
  constructor(
    private readonly repo: IRunRepository,
    private readonly trains: ITrainLookup,
    private readonly schedules: IScheduleLookup,
    private readonly coaches: ICoachLookup,
  ) {}

  async generateRuns(
    trainNumber: string,
    input: generateRunsInput,
  ): Promise<GenerateRunsResult> {
    const train = await this.trains.getTrain(trainNumber);
    const schedule = await this.schedules.getSchedule(trainNumber);
    if (!schedule.isActive)
      throw new BadRequestError(
        `The schedule of train ${trainNumber} is inactive`,
      );

    const { coaches } = await this.coaches.getCoaches(trainNumber);
    if (coaches.length === 0)
      throw new BadRequestError(`Train ${trainNumber} has no coaches yet`);

    const today = todayIST();
    const fromDate = input.fromDate ?? today;
    if (fromDate < today)
      throw new BadRequestError("fromDate cannot be in the past");
    if (fromDate > addDays(today, MAX_ADVANCE_DAYS)) {
      throw new BadRequestError(
        `fromDate cannot be more than ${MAX_ADVANCE_DAYS} days ahead`,
      );
    }

    const days = input.days ?? DEFAULT_DAYS;
    if (days < 1 || days > MAX_DAYS)
      throw new BadRequestError(`days must be between 1 and ${MAX_DAYS}`);
    const toDate = addDays(fromDate, days - 1);

    const createdCount = await this.repo.bulkCreate(
      train.id,
      fromDate,
      toDate,
      schedule.runningDays,
    );
    return { trainNumber: train.number, fromDate, toDate, createdCount };
  }

  async listRuns(
    trainNumber: string,
    from?: string,
    to?: string,
  ): Promise<RunView[]> {
    const train = await this.trains.getTrain(trainNumber);
    const fromDate = from ?? todayIST();
    const toDate = to ?? addDays(fromDate, DEFAULT_DAYS - 1);
    if (toDate < fromDate)
      throw new BadRequestError("'to' cannot be before 'from'");
    if (toDate > addDays(fromDate, MAX_DAYS - 1)) {
      throw new BadRequestError(`Ask for at most ${MAX_DAYS} days at a time`);
    }

    const runs = await this.repo.listByTrain(train.id, fromDate, toDate);
    return runs.map((r) => this.toView(r, train.number));
  }

  async getRun(trainNumber: string, date: string): Promise<RunView> {
    const train = await this.trains.getTrain(trainNumber);
    const run = await this.repo.findByTrainAndDate(train.id, date);

    if (!run)
      throw new NotFoundError(`Train ${trainNumber} does not run on ${date}`);

    return this.toView(run, train.number);
  }

  async updateStatus(
    trainNumber: string,
    date: string,
    status: ChangeableStatus,
  ): Promise<RunView> {
    const train = await this.trains.getTrain(trainNumber);
    if (date < todayIST())
      throw new BadRequestError("Past runs cannot be changed");

    const run = await this.repo.findByTrainAndDate(train.id, date);
    if (!run)
      throw new NotFoundError(`Train ${trainNumber} does not run on ${date}`);

    if (run.status === "COMPLETED")
      throw new ConflictError("A completed run cannot be changed");
    if (run.status === status) return this.toView(run, trainNumber);

    const updated = await this.repo.updateStatus(train.id, date, status);
    return this.toView(updated!, train.number);
  }

  async getBookableRun(trainNumber: string, date: string): Promise<RunView> {
    const run = await this.getRun(trainNumber, date);
    if (date < todayIST())
      throw new BadRequestError("That date has already passed");
    if (run.status !== "SCHEDULED")
      throw new BadRequestError(
        `Train ${trainNumber} on ${date} is ${run.status}`,
      );
    return run;
  }

  private toView(run: TrainRun, trainNumber: string): RunView {
    return {
      id: run.id,
      trainNumber,
      journeyDate: run.journeyDate,
      weekday: run.weekday,
      status: run.status,
    };
  }
}
