-- МЭЛМИЙ auction schema. The database clock (now()) is the only authority for deadlines.

create table if not exists public.lots (
  id            text primary key,              -- matches artwork id in src/content
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  start_price   bigint not null check (start_price > 0),
  increment     bigint not null check (increment > 0),
  status        text not null default 'scheduled' check (status in ('scheduled', 'closed')),
  winning_bid   uuid,
  closed_at     timestamptz,
  check (ends_at > starts_at)
);

create table if not exists public.bids (
  id            uuid primary key default gen_random_uuid(),
  lot_id        text not null references public.lots (id) on delete cascade,
  bidder_key    text not null,                 -- sha256 of a private id, never the raw id
  bidder_label  text not null,
  amount        bigint not null check (amount > 0),
  placed_at     timestamptz not null default now()
);

create index if not exists bids_lot_amount_idx on public.bids (lot_id, amount desc);

alter table public.lots add constraint lots_winning_bid_fk
  foreign key (winning_bid) references public.bids (id) deferrable initially deferred;

-- Atomic bid: the row lock on the lot serialises concurrent bids for that lot.
create or replace function public.place_bid(p_lot_id text, p_bidder_key text, p_bidder_label text, p_amount bigint)
returns public.bids
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lot public.lots;
  v_top public.bids;
  v_min bigint;
  v_bid public.bids;
begin
  select * into v_lot from public.lots where id = p_lot_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if now() < v_lot.starts_at then raise exception 'NOT_STARTED'; end if;
  if now() >= v_lot.ends_at or v_lot.status = 'closed' then raise exception 'ENDED'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'INVALID'; end if;

  select * into v_top from public.bids where lot_id = p_lot_id order by amount desc, placed_at asc limit 1;
  if found and v_top.bidder_key = p_bidder_key then raise exception 'ALREADY_LEADING'; end if;

  v_min := case when v_top.id is null then v_lot.start_price else v_top.amount + v_lot.increment end;
  if p_amount < v_min then raise exception 'TOO_LOW:%', v_min; end if;

  insert into public.bids (lot_id, bidder_key, bidder_label, amount)
  values (p_lot_id, p_bidder_key, p_bidder_label, p_amount)
  returning * into v_bid;
  return v_bid;
end;
$$;

-- Closes every lot past its deadline and records the highest valid bid as winner.
create or replace function public.finalize_ended_lots()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.lots l
     set status = 'closed',
         closed_at = now(),
         winning_bid = (
           select b.id from public.bids b
            where b.lot_id = l.id and b.placed_at < l.ends_at
            order by b.amount desc, b.placed_at asc
            limit 1)
   where l.status = 'scheduled' and l.ends_at <= now();
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- Optional: close lots on the minute even when nobody is browsing (requires pg_cron).
-- select cron.schedule('melmii-finalize', '* * * * *', 'select public.finalize_ended_lots()');

alter table public.lots enable row level security;
alter table public.bids enable row level security;

create policy "lots are public" on public.lots for select using (true);
create policy "bids are public" on public.bids for select using (true);
-- No insert/update policies: writes only go through place_bid / finalize_ended_lots.

revoke execute on function public.place_bid(text, text, text, bigint) from anon, authenticated;
revoke execute on function public.finalize_ended_lots() from anon, authenticated;

alter publication supabase_realtime add table public.bids;
alter publication supabase_realtime add table public.lots;
