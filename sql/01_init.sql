-- Enum types
CREATE TYPE rola_enum              AS ENUM ('ADMIN', 'WLASCICIEL');
CREATE TYPE charge_type_enum       AS ENUM ('UTRZYMANIE', 'FUNDUSZ_REMONTOWY', 'ZIMNA_WODA', 'SCIEKI', 'CIEPLA_WODA', 'CIEPLO');
CREATE TYPE meter_type_enum        AS ENUM ('ZIMNA_WODA', 'CIEPLA_WODA', 'CIEPLO');
CREATE TYPE payment_status_enum    AS ENUM ('PRZYPISANA', 'NIEPRZYPISANA');
CREATE TYPE ledger_entry_type_enum AS ENUM ('NALICZENIE', 'PLATNOSC', 'KOREKTA');

-- owners
CREATE TABLE owners (
    id          BIGSERIAL    PRIMARY KEY,
    first_name  VARCHAR(100) NOT NULL,
    last_name   VARCHAR(100) NOT NULL,
    phone       VARCHAR(20),
    payer_code  VARCHAR(20)  NOT NULL UNIQUE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- users
CREATE TABLE users (
    id            BIGSERIAL    PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          rola_enum    NOT NULL,
    owner_id      BIGINT       REFERENCES owners(id) ON DELETE SET NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- flats
CREATE TABLE flats (
    id              BIGSERIAL     PRIMARY KEY,
    building_number VARCHAR(20)   NOT NULL,
    flat_number     VARCHAR(20)   NOT NULL,
    area_m2         NUMERIC(8,2)  NOT NULL CHECK (area_m2 > 0),
    owner_id        BIGINT        NOT NULL REFERENCES owners(id),
    created_at      TIMESTAMP     NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_flat UNIQUE (building_number, flat_number)
);

-- meters
CREATE TABLE meters (
    id            BIGSERIAL        PRIMARY KEY,
    flat_id       BIGINT           NOT NULL REFERENCES flats(id) ON DELETE CASCADE,
    type          meter_type_enum  NOT NULL,
    serial_number VARCHAR(50)      UNIQUE
);

-- meter_readings
CREATE TABLE meter_readings (
    id            BIGSERIAL     PRIMARY KEY,
    meter_id      BIGINT        NOT NULL REFERENCES meters(id) ON DELETE CASCADE,
    value         NUMERIC(12,3) NOT NULL CHECK (value >= 0),
    reading_date  DATE          NOT NULL,
    entered_at    TIMESTAMP     DEFAULT NOW(),
    entered_by_id BIGINT        REFERENCES users(id) ON DELETE SET NULL
);

-- rates
CREATE TABLE rates (
    id            BIGSERIAL          PRIMARY KEY,
    type          charge_type_enum   NOT NULL,
    value         NUMERIC(10,4)      NOT NULL CHECK (value > 0),
    valid_from    DATE               NOT NULL,
    valid_to      DATE,
    created_at    TIMESTAMP          NOT NULL DEFAULT NOW(),
    created_by_id BIGINT             REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_rate_dates CHECK (valid_to IS NULL OR valid_to >= valid_from)
);

-- charges
CREATE TABLE charges (
    id                BIGSERIAL          PRIMARY KEY,
    flat_id           BIGINT             NOT NULL REFERENCES flats(id),
    type              charge_type_enum   NOT NULL,
    amount            NUMERIC(12,2)      NOT NULL CHECK (amount >= 0),
    amount_due        NUMERIC(12,2)      NOT NULL CHECK (amount_due >= 0),
    period_from       DATE               NOT NULL,
    period_to         DATE               NOT NULL,
    manual_correction NUMERIC(12,2),
    created_at        TIMESTAMP          NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_charge_period CHECK (period_to >= period_from)
);

-- payments
CREATE TABLE payments (
    id             BIGSERIAL             PRIMARY KEY,
    amount         NUMERIC(12,2)         NOT NULL CHECK (amount > 0),
    payment_date   DATE                  NOT NULL,
    flat_id        BIGINT                REFERENCES flats(id) ON DELETE SET NULL,
    status         payment_status_enum   NOT NULL DEFAULT 'NIEPRZYPISANA',
    transfer_title VARCHAR(500),
    payer_code     VARCHAR(20),
    source         VARCHAR(20)           NOT NULL DEFAULT 'MANUAL',
    registered_at  TIMESTAMP             NOT NULL DEFAULT NOW()
);

-- ledger
CREATE TABLE ledger (
    id               BIGSERIAL               PRIMARY KEY,
    flat_id          BIGINT                  NOT NULL REFERENCES flats(id),
    entry_type       ledger_entry_type_enum  NOT NULL,
    charge_id        BIGINT                  REFERENCES charges(id) ON DELETE SET NULL,
    payment_id       BIGINT                  REFERENCES payments(id) ON DELETE SET NULL,
    operation_amount NUMERIC(12,2)           NOT NULL,
    balance_after    NUMERIC(12,2)           NOT NULL,
    operation_at     TIMESTAMP               NOT NULL DEFAULT NOW(),
    description      VARCHAR(500)
);

-- audit_log
CREATE TABLE audit_log (
    id            BIGSERIAL     PRIMARY KEY,
    table_name    VARCHAR(100)  NOT NULL,
    record_id     BIGINT        NOT NULL,
    changed_by_id BIGINT        REFERENCES users(id) ON DELETE SET NULL,
    changed_at    TIMESTAMP     NOT NULL DEFAULT NOW(),
    field_name    VARCHAR(100),
    old_value     VARCHAR(1000),
    new_value     VARCHAR(1000)
);

-- refresh_token (JWT)
CREATE TABLE refresh_token (
    id         BIGSERIAL    PRIMARY KEY,
    user_id    BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token      VARCHAR(512) NOT NULL UNIQUE,
    expires_at TIMESTAMP    NOT NULL,
    revoked    BOOLEAN      NOT NULL DEFAULT FALSE
);

-- Indexes
CREATE INDEX idx_users_email          ON users(email);
CREATE INDEX idx_flats_owner          ON flats(owner_id);
CREATE INDEX idx_meters_flat          ON meters(flat_id);
CREATE INDEX idx_readings_meter_date  ON meter_readings(meter_id, reading_date DESC);
CREATE INDEX idx_rates_type_date      ON rates(type, valid_from DESC);
CREATE INDEX idx_rates_active         ON rates(type, valid_to) WHERE valid_to IS NULL;
CREATE INDEX idx_charges_flat_period  ON charges(flat_id, period_from);
CREATE INDEX idx_charges_outstanding  ON charges(flat_id, amount_due) WHERE amount_due > 0;
CREATE INDEX idx_payments_flat_date   ON payments(flat_id, payment_date DESC);
CREATE INDEX idx_payments_unassigned  ON payments(status) WHERE status = 'NIEPRZYPISANA';
CREATE INDEX idx_payments_payer_code  ON payments(payer_code);
CREATE INDEX idx_ledger_flat_date     ON ledger(flat_id, operation_at ASC);
CREATE INDEX idx_audit_table_record   ON audit_log(table_name, record_id);
CREATE INDEX idx_refresh_token_user ON refresh_token(user_id);
