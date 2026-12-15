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

-- v3 · reviews: guests review completed stays through a private link
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS review_token        text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS review_requested_at  timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS bookings_review_token_key ON bookings (review_token) WHERE review_token IS NOT NULL;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Bookings confirmed before reviews existed get a token too, so past guests can be invited.
UPDATE bookings SET review_token = translate(encode(gen_random_bytes(18), 'base64'), '+/=', '-_')
 WHERE status = 'confirmed' AND review_token IS NULL;

CREATE TABLE IF NOT EXISTS reviews (
  id             bigserial PRIMARY KEY,
  studio_slug    text        NOT NULL,
  order_id       text        UNIQUE REFERENCES bookings (order_id),   -- one review per stay; NULL for imported reviews
  guest_name     text        NOT NULL,
  guest_city     text        NOT NULL DEFAULT '',
  trip_type      text        CHECK (trip_type IN ('business', 'getaway', 'extended', 'celebration')),
  rating         smallint    NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title          text        NOT NULL DEFAULT '',
  body           text        NOT NULL,
  stay_month     text        NOT NULL,                                -- YYYY-MM
  source         text        NOT NULL DEFAULT 'direct' CHECK (source IN ('direct', 'airbnb', 'google', 'booking', 'other')),
  verified       boolean     NOT NULL DEFAULT false,                  -- true only when linked to a paid, completed booking
  status         text        NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden')),
  featured       boolean     NOT NULL DEFAULT false,
  host_reply     text,
  host_reply_at  timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reviews_studio_idx ON reviews (studio_slug, created_at DESC) WHERE status = 'published';

-- v4 · prices set in the admin, and bookings taken by phone or WhatsApp
-- Each studio's nightly price before GST. Studios without a row use the defaults in lib/studios.ts.
CREATE TABLE IF NOT EXISTS studio_rates (
  studio_slug   text        PRIMARY KEY,
  rate          integer     NOT NULL CHECK (rate > 0),          -- Sunday to Thursday nights, INR
  weekend_rate  integer     NOT NULL CHECK (weekend_rate > 0),  -- Friday and Saturday nights, INR
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Special prices for chosen dates (festivals, long weekends, quiet weeks).
CREATE TABLE IF NOT EXISTS special_rates (
  id           bigserial   PRIMARY KEY,
  studio_slug  text,                                            -- NULL = every studio
  check_in     date        NOT NULL,                            -- first night
  check_out    date        NOT NULL,                            -- morning after the last night
  mode         text        NOT NULL CHECK (mode IN ('fixed', 'percent')),
  value        integer     NOT NULL,                            -- INR per night, or % up (+) or down (−)
  label        text        NOT NULL DEFAULT '',
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (check_out > check_in)
);

CREATE INDEX IF NOT EXISTS special_rates_idx ON special_rates (check_out);

-- Bookings entered in the admin: how the guest paid (UPI, cash…), and a third payment kind.
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_method text;
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_payment_provider_check;
ALTER TABLE bookings ADD CONSTRAINT bookings_payment_provider_check CHECK (payment_provider IN ('razorpay', 'mock', 'manual'));
