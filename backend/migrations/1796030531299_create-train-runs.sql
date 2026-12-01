-- Up Migration
create table train_runs (
  id bigint generated always as identity primary key,
  train_id bigint not null references trains(id),
  journey_date date not null,
  status varchar(12) not null default 'SCHEDULED',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint status_chk CHECK (status IN ('SCHEDULED', 'CANCELLED', 'COMPLETED')),
  constraint uq_train_runs_train_date UNIQUE (train_id, journey_date)
);

create index idx_train_runs_date on train_runs (train_id, journey_date);

create trigger train_runs_set_updated_at
before update on train_runs
for each row execute function set_updated_at();

-- Down Migration
DROP INDEX IF EXISTS idx_train_runs_date_status;
DROP TRIGGER IF EXISTS train_runs_set_updated_at ON train_runs;
DROP TABLE IF EXISTS train_runs;
