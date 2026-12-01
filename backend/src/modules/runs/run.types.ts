export type RunStatus = "SCHEDULED" | "CANCELLED" | "COMPLETED";
export type ChangeableStatus = "SCHEDULED" | "CANCELLED";

// inputs from controller
export interface generateRunsInput {
  fromDate?: string;
  days?: number;
}

// what repo needs
export interface TrainRun {
  id: string;
  trainId: string;
  journeyDate: string;
  weekday: string;
  status: RunStatus;
}

// what api will return
export interface RunView {
  id: string;
  trainNumber: string;
  journeyDate: string;
  weekday: string;
  status: RunStatus;
}

// output
export interface GenerateRunsResult {
  trainNumber: string;
  fromDate: string;
  toDate: string;
  createdCount: number;
}

// dependencies
export interface IRunRepository {
  bulkCreate(
    trainId: string,
    fromDate: string,
    toDate: string,
    days: number[],
  ): Promise<number>;
  listByTrain(
    trainId: string,
    fromDate: string,
    toDate: string,
  ): Promise<TrainRun[]>;
  findByTrainAndDate(trainId: string, date: string): Promise<TrainRun | null>;
  updateStatus(
    trainId: string,
    date: string,
    status: ChangeableStatus,
  ): Promise<TrainRun | null>;
}

// need from other modules
export interface ITrainLookup {
  getTrain(number: string): Promise<{ id: string; number: string }>;
}
export interface IScheduleLookup {
  getSchedule(
    trainNumber: string,
  ): Promise<{ runningDays: number[]; isActive: boolean }>;
}
export interface ICoachLookup {
  getCoaches(trainNumber: string): Promise<{ coaches: { id: string }[] }>;
}
export interface IRunLookup {
  getBookableRun(trainNumber: string, date: string): Promise<RunView>;
}
