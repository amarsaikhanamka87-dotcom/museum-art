-- Demo lots, scheduled relative to the moment the seed runs. Ids match src/content/artworks-*.ts.
insert into public.lots (id, starts_at, ends_at, start_price, increment) values
  ('one-day',         now() - interval '2 hours',   now() + interval '9 minutes',  6500000,  250000),
  ('day-summer',      now() - interval '5 hours',   now() + interval '3 hours',    8000000,  500000),
  ('bogd-khan',       now() - interval '1 hour',    now() + interval '26 hours',  12000000,  500000),
  ('dondogdulam',     now() - interval '3 days',    now() - interval '5 hours',    9000000,  500000),
  ('green-tara',      now() + interval '4 minutes', now() + interval '2 days',     5000000,  250000),
  ('zanabazar-self',  now() - interval '200 minutes', now() + interval '50 hours',10000000,  500000),
  ('white-tara-thangka',  now() + interval '20 hours',  now() + interval '3 days',     7500000,  250000),
  ('yama',            now() - interval '2 days',    now() - interval '30 minutes', 2500000,  100000),
  ('white-tara-sculpture', now() - interval '100 minutes', now() + interval '8 hours', 15000000, 1000000),
  ('maitreya',        now() - interval '500 minutes', now() + interval '70 hours',11000000,  500000)
on conflict (id) do update set starts_at = excluded.starts_at, ends_at = excluded.ends_at,
  status = 'scheduled', winning_bid = null, closed_at = null;
