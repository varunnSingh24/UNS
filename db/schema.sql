-- Urban Nova Stays · booking schema (PostgreSQL 13+)
-- Apply with: npm run db:migrate   (idempotent, safe to re-run)

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS bookings (
  id               bigserial PRIMARY KEY,
  order_id         text        NOT NULL UNIQUE,          -- payment gateway order id
  reference        text        UNIQUE,                   -- UNS-YYYY-XXXX, set on confirmation
  studio_slug      text        NOT NULL,
  check_in         date        NOT NULL,
  check_out        date        NOT NULL,
  stay             daterange   GENERATED ALWAYS AS (daterange(check_in, check_out, '[)')) STORED,
  guests           integer     NOT NULL CHECK (guests > 0),
  guest_name       text        NOT NULL,
  guest_email      text        NOT NULL,
  guest_phone      text        NOT NULL,                 -- digits incl. country code
  special_requests text        NOT NULL DEFAULT '',
  subtotal         integer     NOT NULL,                 -- INR
  gst              integer     NOT NULL,
  total            integer     NOT NULL,
  status           text        NOT NULL CHECK (status IN ('pending', 'confirmed', 'expired', 'cancelled', 'refunded')),
  hold_expires_at  timestamptz NOT NULL,
  payment_provider text        NOT NULL CHECK (payment_provider IN ('razorpay', 'mock')),
  payment_id       text,
  email_status     text,
  whatsapp_status  text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  confirmed_at     timestamptz,
  CHECK (check_out > check_in),
  -- The database itself refuses two live bookings (held or confirmed) on overlapping nights.
  CONSTRAINT bookings_no_overlap EXCLUDE USING gist (studio_slug WITH =, stay WITH &&)
    WHERE (status IN ('pending', 'confirmed'))
);

CREATE INDEX IF NOT EXISTS bookings_live_idx ON bookings (studio_slug, check_out) WHERE status IN ('pending', 'confirmed');

-- Owner blocks: maintenance, personal use, or stays sold on other channels.
--   INSERT INTO blocked_dates (studio_slug, check_in, check_out, reason)
--   VALUES ('nova-apex-01', '2027-01-10', '2027-01-14', 'Airbnb booking');
CREATE TABLE IF NOT EXISTS blocked_dates (
  id          bigserial PRIMARY KEY,
  studio_slug text        NOT NULL,
  check_in    date        NOT NULL,
  check_out   date        NOT NULL,
  reason      text        NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (check_out > check_in)
);

CREATE INDEX IF NOT EXISTS blocked_dates_idx ON blocked_dates (studio_slug, check_out);

-- v2 · admin: cancellations and refunds
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS refund_amount integer;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS refund_id     text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_at  timestamptz;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancel_reason text;
CREATE INDEX IF NOT EXISTS bookings_status_checkin_idx ON bookings (status, check_in);
