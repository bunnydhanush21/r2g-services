-- R2G SERVICES LTD — Database Migration DDL
-- Target: PostgreSQL 14+ / Supabase
-- Theme: Underground Electronic Music Event Curation Platform

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Custom Enums
CREATE TYPE event_status_type AS ENUM ('DRAFT', 'CONFIRMED', 'PAST', 'SOLD_OUT');
CREATE TYPE media_type_enum AS ENUM ('IMAGE', 'VIDEO');
CREATE TYPE aspect_ratio_enum AS ENUM ('SQUARE_1_1', 'PORTRAIT_4_5', 'LANDSCAPE_16_9');
CREATE TYPE inquiry_type_enum AS ENUM ('ARTIST_BOOKING', 'EVENT_PRODUCTION', 'TOUR_MANAGEMENT', 'VENUE_PARTNERSHIP', 'GENERAL');
CREATE TYPE inquiry_status_enum AS ENUM ('NEW', 'IN_PROGRESS', 'BOOKED', 'ARCHIVED');

-- 2. Events Table
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    status event_status_type DEFAULT 'DRAFT' NOT NULL,
    date TIMESTAMPTZ NOT NULL,
    doors_time VARCHAR(50),
    city VARCHAR(100) NOT NULL,
    venue VARCHAR(255) NOT NULL,
    genre VARCHAR(100) NOT NULL,
    flyer_url TEXT NOT NULL,
    flyer_ratio aspect_ratio_enum DEFAULT 'PORTRAIT_4_5' NOT NULL,
    ticket_url TEXT,
    concept_brief TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    capacity INTEGER,
    ticket_price_min NUMERIC(10, 2),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. Artists Table
CREATE TABLE IF NOT EXISTS artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    stage_name VARCHAR(150) UNIQUE NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    primary_genre VARCHAR(100) NOT NULL,
    origin_city VARCHAR(100) NOT NULL,
    origin_country VARCHAR(100) NOT NULL,
    bio TEXT NOT NULL,
    press_shot_url TEXT NOT NULL,
    press_shot_ratio aspect_ratio_enum DEFAULT 'PORTRAIT_4_5' NOT NULL,
    order_priority INTEGER DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    instagram_handle VARCHAR(100),
    soundcloud_url TEXT,
    spotify_url TEXT,
    resident_advisor TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. Many-to-Many Artist on Events
CREATE TABLE IF NOT EXISTS artists_on_events (
    artist_id UUID REFERENCES artists(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'Headliner',
    set_start_time VARCHAR(20),
    PRIMARY KEY (artist_id, event_id)
);

-- 5. Showcase Gallery Media
CREATE TABLE IF NOT EXISTS gallery_media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    caption TEXT,
    media_type media_type_enum DEFAULT 'IMAGE' NOT NULL,
    media_url TEXT NOT NULL,
    aspect_ratio aspect_ratio_enum DEFAULT 'SQUARE_1_1' NOT NULL,
    location VARCHAR(150),
    is_featured BOOLEAN DEFAULT FALSE NOT NULL,
    order_priority INTEGER DEFAULT 0 NOT NULL,
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. Contact Inquiries & Leads Inbox
CREATE TABLE IF NOT EXISTS inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    inquiry_type inquiry_type_enum DEFAULT 'GENERAL' NOT NULL,
    status inquiry_status_enum DEFAULT 'NEW' NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    message TEXT NOT NULL,
    budget_range VARCHAR(100),
    target_date TIMESTAMPTZ,
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 7. High-Performance Indexes
CREATE INDEX IF NOT EXISTS idx_events_status_date ON events(status, date);
CREATE INDEX IF NOT EXISTS idx_events_city ON events(city);
CREATE INDEX IF NOT EXISTS idx_artists_order ON artists(order_priority);
CREATE INDEX IF NOT EXISTS idx_gallery_featured ON gallery_media(is_featured, order_priority);
CREATE INDEX IF NOT EXISTS idx_inquiries_status_created ON inquiries(status, created_at);

-- 8. Updated At Auto-Trigger
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_artists_updated_at BEFORE UPDATE ON artists FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_gallery_updated_at BEFORE UPDATE ON gallery_media FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
CREATE TRIGGER trg_inquiries_updated_at BEFORE UPDATE ON inquiries FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
