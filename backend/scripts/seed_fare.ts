import { pool, query } from "../src/infra/db";

// 100 = 1x. The numbers for 2A and 1A are placeholders: set your own.
const MULTIPLIERS: [classCode: string, pct: number][] = [
  ["2S", 100],
  ["SL", 150],
  ["CC", 200],
  ["EC", 225],
  ["3A", 250],
  ["2A", 350],
  ["1A", 500],
];

async function main() {
  for (const [code, pct] of MULTIPLIERS) {
    const rows = await query(
      `INSERT INTO fare (class_id, multiplier_pct)
       SELECT id, $2::smallint FROM classes WHERE code = $1
       ON CONFLICT (class_id) DO UPDATE
         SET multiplier_pct = EXCLUDED.multiplier_pct, is_active = true
       RETURNING id`,
      [code, pct],
    );
    if (rows.length === 0)
      throw new Error(
        `Class ${code} not found: run npm run seed:classes first`,
      );
  }

  console.table(
    await query(
      `SELECT cl.code AS class, f.multiplier_pct AS pct, f.is_active
       FROM fare f JOIN classes cl ON cl.id = f.class_id ORDER BY f.multiplier_pct`,
    ),
  );
}

main()
  .catch((e) => {
    console.error("Seed fare failed:", e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
