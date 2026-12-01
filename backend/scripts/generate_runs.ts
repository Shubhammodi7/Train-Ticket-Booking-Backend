import { pool, query } from "../src/infra/db";
import { container } from "../src/container";
import { AppError } from "../src/common/errors/app-error";

async function main() {
  for (let page = 1; ; page++) {
    const trains = await container.trainService.listTrains(page, 50);
    if (trains.length === 0) break;

    for (const t of trains) {
      try {
        const r = await container.runService.generateRuns(t.number, {});
        console.log(
          `Train ${t.number}: created ${r.createdCount} runs (${r.fromDate} to ${r.toDate})`,
        );
      } catch (err) {
        if (err instanceof AppError)
          console.log(`Train ${t.number}: skipped (${err.message})`);
        else throw err;
      }
    }
  }

  console.table(
    await query(`
      SELECT t.number AS train, count(*) AS runs,
             to_char(min(r.journey_date), 'YYYY-MM-DD') AS first_run,
             to_char(max(r.journey_date), 'YYYY-MM-DD') AS last_run
      FROM train_runs r JOIN trains t ON t.id = r.train_id
      GROUP BY t.number ORDER BY t.number`),
  );
}

main()
  .catch((e) => {
    console.error("Generate runs failed:", e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
