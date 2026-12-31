create table if not exists sources (
  id serial primary key,
  name text not null,
  url text,
  publisher text,
  published_on date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists records (
  id serial primary key,
  category text not null,
  title text not null,
  summary text,
  body text,
  tags text[] not null default '{}',
  status text not null default '待核实',
  source_id integer references sources(id),
  collected_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists records_category_idx on records (category);
create index if not exists records_status_idx on records (status);
create index if not exists records_updated_idx on records (updated_at desc);
