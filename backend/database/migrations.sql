DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

CREATE TYPE message_sender AS ENUM ('customer', 'staff', 'ai', 'system');
CREATE TYPE conversation_status AS ENUM ('active', 'closed', 'archived');
CREATE TYPE appointment_status_types AS ENUM ('cancelled', 'rearranged', 'going ahead', 'no show', 'completed');

CREATE TABLE clinics (
    clinic_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_name VARCHAR(255) UNIQUE NOT NULL
    -- ADD GEOMETRY??
);

CREATE TABLE clinic_details (
    detail_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id uuid REFERENCES clinics(clinic_id) ON DELETE CASCADE,
    phone VARCHAR(50),
    email VARCHAR(100),
    website VARCHAR(200),
    street VARCHAR(255),
    city VARCHAR(100),
    postcode VARCHAR(20),
    country VARCHAR(100),
    operating_hours JSONB,
    services JSONB,
    social_media JSONB
);

CREATE TABLE appointment_types (
    appointment_type_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    service_name VARCHAR(255) UNIQUE NOT NULL,
    appointment_length INTERVAL NOT NULL,
    appointment_price NUMERIC(6, 2) NOT NULL,
    cancellation_fee_percentage NUMERIC(5, 2) NOT NULL DEFAULT 100.00 -- Percentage fee, default is 100% of the appointment price
);

CREATE TABLE roles (
    role_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name VARCHAR(255) UNIQUE NOT NULL
);

CREATE TABLE staff (
    staff_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_name VARCHAR(255) NOT NULL,
    clinic_id uuid REFERENCES clinics(clinic_id) ON DELETE CASCADE, -- If clinic goes so do staff, if working at new clinic they need to go through onboarding again
    role_id uuid REFERENCES roles(role_id) ON DELETE SET NULL,
    staff_email VARCHAR(255) UNIQUE,
    google_calendar_link VARCHAR(255),
    password_hash TEXT -- Not all staff will have login permission
);


CREATE TABLE contact_platforms (
    contact_platform_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    platform_name VARCHAR(255) UNIQUE NOT NULL,
    platform_api_details JSONB
);


CREATE TABLE customers (
    customer_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) UNIQUE,
    customer_email VARCHAR(255) UNIQUE,
    address VARCHAR(255),
    priority VARCHAR(20)
    CONSTRAINT customer_has_contact CHECK ( -- Check it has email or phone number
        (phone_number IS NOT NULL) OR (customer_email IS NOT NULL)
    ),
    contact_platform_id uuid REFERENCES contact_platforms(contact_platform_id) ON DELETE SET NULL,
    lead_converted BOOLEAN DEFAULT FALSE,
    do_not_contact BOOLEAN DEFAULT FALSE,
    last_contacted TIMESTAMPTZ,
    chased_up BOOLEAN DEFAULT FALSE
);


CREATE TABLE leads (
    lead_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid REFERENCES customers(customer_id) ON DELETE CASCADE,
    qualifying_detail TEXT,
    clinic_id uuid REFERENCES clinics(clinic_id) ON DELETE CASCADE,
    preferred_contact_datetime TIMESTAMPTZ
);

CREATE TABLE conversations (
    conversation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid REFERENCES customers(customer_id) ON DELETE CASCADE, -- If no appointment converted, no need to keep conversation. Restricted in appointments table so if appointment converted, conversation will be kept
    lead_id uuid REFERENCES leads(lead_id) ON DELETE CASCADE,
    contact_platform_id uuid REFERENCES contact_platforms(contact_platform_id) ON DELETE SET NULL,
    clinic_id uuid REFERENCES clinics(clinic_id) ON DELETE SET NULL,
    follow_up_message_sent BOOLEAN DEFAULT FALSE,
    start_datetime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    end_datetime TIMESTAMPTZ,
    last_message_datetime TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP, -- NEED TO UPDATE WHEN MESSAGE SENT
    status conversation_status DEFAULT 'active',
    ai_enabled BOOLEAN DEFAULT TRUE
);

CREATE TABLE appointments (
    appointment_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid REFERENCES customers(customer_id) ON DELETE RESTRICT,
    clinic_id uuid REFERENCES clinics(clinic_id) ON DELETE RESTRICT,
    appointment_type_id uuid REFERENCES appointment_types(appointment_type_id) ON DELETE RESTRICT,
    staff_id uuid REFERENCES staff(staff_id) ON DELETE SET NULL,
    appointment_datetime TIMESTAMPTZ NOT NULL,
    reminder_sent BOOLEAN DEFAULT FALSE,
    appointment_status appointment_status_types NOT NULL,
    notes TEXT,
    conversation_id uuid REFERENCES conversations(conversation_id) ON DELETE SET NULL,
    pushed_to_calendar BOOLEAN DEFAULT FALSE
);
CREATE TABLE messages (
    message_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    message_timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    message_text TEXT NOT NULL,
    sender message_sender NOT NULL
);

CREATE TABLE automation_emails (
    email_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id uuid REFERENCES clinics(clinic_id) ON DELETE CASCADE,
    template_key VARCHAR(100) NOT NULL,
    template_name VARCHAR(255) NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    trigger_type VARCHAR(100),
    trigger_offset_minutes INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (clinic_id, template_key)
);

CREATE TABLE sent_automation_emails (
    sent_email_id UUID PRIMARY KEY,
    appointment_id UUID NOT NULL,
    clinic_id UUID NOT NULL,
    customer_id UUID NOT NULL,
    email_id UUID NOT NULL,
    template_key VARCHAR(100) NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    subject TEXT,
    rendered_body TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    error_message TEXT,
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_email_per_event UNIQUE (appointment_id, template_key)
);


CREATE TABLE IF NOT EXISTS conversation_stars (
  staff_id UUID NOT NULL,
  conversation_id UUID NOT NULL,
  starred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (staff_id, conversation_id)
);

CREATE INDEX IF NOT EXISTS idx_conversation_stars_staff_id
  ON conversation_stars(staff_id);

CREATE INDEX IF NOT EXISTS idx_conversation_stars_conversation_id
  ON conversation_stars(conversation_id);

  CREATE TABLE IF NOT EXISTS conversation_events (
  event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(conversation_id) ON DELETE CASCADE,
  event_timestamp timestamptz NOT NULL DEFAULT now(),
  event_type varchar(30) NOT NULL,               -- 'opened' | 'closed'
  actor_type varchar(30) NOT NULL DEFAULT 'staff',
  actor_id uuid NULL
);

CREATE INDEX IF NOT EXISTS idx_conversation_events_conversation_time
  ON conversation_events(conversation_id, event_timestamp);


CREATE OR REPLACE FUNCTION update_last_message_datetime()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE conversations
    SET last_message_datetime = CURRENT_TIMESTAMP
    WHERE conversation_id = NEW.conversation_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_last_message
AFTER INSERT ON messages
FOR EACH ROW
EXECUTE FUNCTION update_last_message_datetime();

