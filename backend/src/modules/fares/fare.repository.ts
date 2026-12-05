import { query } from "../../infra/db";
import { FareRow, IFareRepository } from "./fare.types";

const SELECT = `
  select f.id, c1.code as "classCode",
      f.multiplier_pct as "multiplierPct", f.is_active as "isActive"
  from fare f
  join classes c1 on c1.id = f.class_id
`;

export class FareRepository implements IFareRepository {
  listActive(): Promise<FareRow[]> {
    return query<FareRow>(
      `${SELECT} where f.is_active = true and c1.is_active = true order by f.multiplier_pct, c1.code`,
    );
  }

  async findClassByCode(classCode: string): Promise<FareRow | null> {
    const rows = await query<FareRow>(
      `${SELECT} where c1.code = $1 and f.is_active = true and c1.is_active = true`,
      [classCode],
    );

    return rows[0] ?? null;
  }

  async upsert(
    classId: string,
    multiplierPct: number,
    isActive: boolean,
  ): Promise<FareRow> {
    const rows = await query<FareRow>(
      `with up as (
        insert into fare (class_id, multiplier_pct, is_active)
        values ($1, $2, $3)
        on conflict (class_id) do update
          set multiplier_pct = excluded.multiplier_pct,
          is_active = excluded.is_active
        returning id, class_id, multiplier_pct, is_active
      )
      select up.id, c1.code as "classCode",
        up.multiplier_pct as "multiplierPct", up.is_active as "isActive"
      from up join classes c1 on c1.id = up.class_id  
      `,
      [classId, multiplierPct, isActive],
    );

    return rows[0];
  }
}
