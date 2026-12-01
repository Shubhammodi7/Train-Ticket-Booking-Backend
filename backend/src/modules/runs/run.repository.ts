import { query } from "../../infra/db";
import { ChangeableStatus, IRunRepository, TrainRun } from "./run.types";

const COLUMNS = `id, train_id AS "trainId",
  to_char(journey_date, 'YYYY-MM-DD') AS "journeyDate",
  to_char(journey_date, 'DY') AS weekday,
  status
`;

export class RunRepository implements IRunRepository {
  async bulkCreate(
    trainId: string,
    fromDate: string,
    toDate: string,
    days: number[],
  ): Promise<number> {
    const rows = await query<{ id: string }>(
      `insert into train_runs (train_id, journey_date)
      select $1, d::date
      from generate_series($2::date::timestamp, $3::date::timestamp, interval '1 day') AS d
      where extract(isodow from d)::int = ANY($4::int[])
      on conflict (train_id, journey_date) do nothing
      returning id
      `,
      [trainId, fromDate, toDate, days],
    );

    return rows.length;
  }
  listByTrain(
    trainId: string,
    fromDate: string,
    toDate: string,
  ): Promise<TrainRun[]> {
    return query<TrainRun>(
      `select ${COLUMNS} from train_runs
      where train_id = $1 and journey_date between $2::date and $3::date
      order by journey_date
      `,
      [trainId, fromDate, toDate],
    );
  }
  async findByTrainAndDate(
    trainId: string,
    date: string,
  ): Promise<TrainRun | null> {
    const rows = await query<TrainRun>(
      `select ${COLUMNS} from train_runs where train_id = $1 and journey_date = $2::date
      `,
      [trainId, date],
    );
    return rows[0] ?? null;
  }
  async updateStatus(
    trainId: string,
    date: string,
    status: ChangeableStatus,
  ): Promise<TrainRun | null> {
    const rows = await query<TrainRun>(
      `update train_runs set status = $3
      where train_id = $1 and journey_date = $2::date
      returning ${COLUMNS}
      `,
      [trainId, date, status],
    );
    return rows[0] ?? null;
  }
}
