-- Up Migration
create table fare (
  id bigint generated always as identity primary key,
  class_id bigint not null unique references classes(id),
  multiplier_pct smallint not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint multiplier_pct_chk check (multiplier_pct between 50 and 1000)
);

comment on column fare.multiplier_pct is '100 = 1x, 150 = 1.5x, 225 = 2.25x';

create trigger fare_set_updated_at
before update on fare
for each row execute function set_updated_at();

-- Down Migration
drop trigger if exists fare_set_updated_at on fare;
drop table if exists fare;