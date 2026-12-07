-- The Power Shift: visitor analytics.
-- Paste all of this into Supabase > SQL Editor and click Run. It is safe to run again.

-- One row per anonymous event sent by the site's tracker.
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visit_id uuid not null,
  type text not null,
  path text not null,
  section text check (char_length(section) <= 40),
  value integer check (value between 0 and 86400),
  source text check (char_length(source) <= 40),
  device text check (device in ('phone', 'tablet', 'desktop'))
);

-- The allowed event types and pages, kept as named checks so they can be changed on a re-run.
alter table public.analytics_events drop constraint if exists analytics_events_type_check;
alter table public.analytics_events add constraint analytics_events_type_check
  check (type in ('page_view', 'scroll', 'section_view', 'section_time', 'exit', 'reserve_click'));
alter table public.analytics_events drop constraint if exists analytics_events_path_check;
alter table public.analytics_events add constraint analytics_events_path_check check (path in ('/'));

create index if not exists analytics_events_created_at_idx on public.analytics_events (created_at);
create index if not exists analytics_events_type_created_at_idx on public.analytics_events (type, created_at);

-- Only the site's server writes and reads, with the secret key. Row level security with no policies
-- shuts out the public (anon) key and signed-in users entirely.
alter table public.analytics_events enable row level security;
revoke all on public.analytics_events from anon, authenticated;

-- Everything the /admin dashboard shows, for the last p_days days, in one call.
drop function if exists public.analytics_summary(integer);
create function public.analytics_summary(p_days integer default 30)
returns jsonb
language sql
stable
set search_path = public
as $$
  with e as (
    select *
    from analytics_events
    where created_at >= now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365)))
  ),
  visits as (
    select
      v.visit_id,
      min(v.created_at) as started,
      max(coalesce(v.source, 'direct')) filter (where v.type = 'page_view') as source,
      max(coalesce(v.device, 'desktop')) filter (where v.type = 'page_view') as device,
      coalesce(max(v.value) filter (where v.type = 'scroll'), 0) as max_scroll,
      max(v.value) filter (where v.type = 'exit') as seconds,
      bool_or(v.type = 'reserve_click') as clicked
    from e v
    group by v.visit_id
    having bool_or(v.type = 'page_view')
  )
  select jsonb_build_object(
    'visits', (select count(*) from visits),
    'reserveClicks', (select count(*) from visits where clicked),
    'avgSeconds', (select coalesce(round(avg(seconds)), 0) from visits where seconds <= 7200),
    'medianSeconds', (
      select coalesce(round(percentile_cont(0.5) within group (order by seconds)), 0)
      from visits
      where seconds <= 7200
    ),
    'avgScroll', (select coalesce(round(avg(max_scroll)), 0) from visits),
    'bounces', (select count(*) from visits where max_scroll < 25 and not clicked),
    'live', (
      select count(distinct visit_id)
      from analytics_events
      where created_at >= now() - interval '5 minutes'
    ),
    'daily', coalesce((
      select jsonb_agg(d order by d.day)
      from (
        select
          (started at time zone 'Asia/Kolkata')::date as day,
          count(*) as visits,
          count(*) filter (where clicked) as clicks
        from visits
        group by 1
      ) d
    ), '[]'::jsonb),
    'hourly', coalesce((
      select jsonb_agg(h order by h.hour)
      from (
        select extract(hour from started at time zone 'Asia/Kolkata')::int as hour, count(*) as visits
        from visits
        group by 1
      ) h
    ), '[]'::jsonb),
    'scroll', coalesce((
      select jsonb_agg(s order by s.depth)
      from (
        select depth, count(*) filter (where max_scroll >= depth) as visits
        from visits, unnest(array[25, 50, 75, 100]) as depth
        group by depth
      ) s
    ), '[]'::jsonb),
    'timeBuckets', coalesce((
      select jsonb_agg(t order by t.position)
      from (
        select b.position, b.label, count(v.visit_id) as visits
        from (values (1, '0–10s', 0, 10), (2, '10–30s', 10, 30), (3, '30s–1m', 30, 60), (4, '1–3m', 60, 180), (5, '3–10m', 180, 600), (6, '10m+', 600, 86401))
          as b(position, label, low, high)
        left join visits v on v.seconds >= b.low and v.seconds < b.high
        group by b.position, b.label
      ) t
    ), '[]'::jsonb),
    'sections', coalesce((
      select jsonb_agg(s order by s.visits desc)
      from (
        select
          v.section,
          v.visits,
          coalesce(t.avg_seconds, 0) as avg_seconds,
          coalesce(t.total_seconds, 0) as total_seconds
        from (
          select section, count(distinct visit_id) as visits
          from e
          where type = 'section_view' and section is not null
          group by section
        ) v
        left join (
          select section, round(avg(value)) as avg_seconds, sum(value) as total_seconds
          from e
          where type = 'section_time' and section is not null
          group by section
        ) t using (section)
      ) s
    ), '[]'::jsonb),
    'exits', coalesce((
      select jsonb_agg(x order by x.visits desc)
      from (
        select coalesce(section, 'hero') as section, count(distinct visit_id) as visits
        from e
        where type = 'exit'
        group by 1
      ) x
    ), '[]'::jsonb),
    'clickSections', coalesce((
      select jsonb_agg(x order by x.clicks desc)
      from (
        select coalesce(section, 'other') as section, count(*) as clicks
        from e
        where type = 'reserve_click'
        group by 1
      ) x
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(x order by x.visits desc)
      from (
        select coalesce(source, 'direct') as source, count(*) as visits, count(*) filter (where clicked) as clicks
        from visits
        group by 1
      ) x
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(x order by x.visits desc)
      from (
        select coalesce(device, 'desktop') as device, count(*) as visits, count(*) filter (where clicked) as clicks
        from visits
        group by 1
      ) x
    ), '[]'::jsonb)
  );
$$;

-- Only the server (service_role, the secret key) may run the summary.
revoke all on function public.analytics_summary(integer) from public, anon, authenticated;
grant execute on function public.analytics_summary(integer) to service_role;
