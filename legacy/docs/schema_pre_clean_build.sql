-- ============================================================
-- REALPOLITICSKE
-- Kenyan Fiscal Data Platform
-- PostgreSQL + PostGIS
-- Fiscal coverage: 2013/14 - 2026/27
-- ============================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================
-- UPDATED_AT FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. FISCAL YEARS
-- ============================================================

CREATE TABLE fiscal_years (
    id              BIGSERIAL PRIMARY KEY,

    fiscal_year     VARCHAR(7) NOT NULL UNIQUE,
    start_year      INTEGER NOT NULL,
    end_year        INTEGER NOT NULL,

    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,

    is_estimated    BOOLEAN NOT NULL DEFAULT FALSE,
    is_current      BOOLEAN NOT NULL DEFAULT FALSE,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fiscal_year_format_chk
        CHECK (fiscal_year ~ '^[0-9]{4}/[0-9]{2}$'),

    CONSTRAINT fiscal_year_sequence_chk
        CHECK (
            end_year = start_year + 1
            AND start_year = LEFT(fiscal_year, 4)::INTEGER
            AND end_year = (
                LEFT(fiscal_year, 4)::INTEGER + 1
            )
        ),

    CONSTRAINT fiscal_year_dates_chk
        CHECK (end_date > start_date),

    CONSTRAINT fiscal_year_start_year_chk
        CHECK (start_year BETWEEN 1900 AND 2200)
);

CREATE INDEX idx_fiscal_years_start_year
    ON fiscal_years(start_year);

CREATE UNIQUE INDEX uq_fiscal_year_current
    ON fiscal_years(is_current)
    WHERE is_current = TRUE;

CREATE TRIGGER trg_fiscal_years_updated_at
BEFORE UPDATE ON fiscal_years
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 2. ARMS OF GOVERNMENT
-- ============================================================

CREATE TABLE arms_of_government (
    id              BIGSERIAL PRIMARY KEY,

    code            VARCHAR(30) NOT NULL UNIQUE,
    name            VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_arms_of_government_name
    ON arms_of_government(name);

CREATE TRIGGER trg_arms_of_government_updated_at
BEFORE UPDATE ON arms_of_government
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 3. COUNTIES
-- ============================================================

CREATE TABLE counties (
    id              BIGSERIAL PRIMARY KEY,

    county_code     CHAR(3) NOT NULL UNIQUE,
    county_name     VARCHAR(100) NOT NULL UNIQUE,

    boundary        geometry(MULTIPOLYGON, 4326),

    area_km2        NUMERIC(14,2),
    capital         VARCHAR(100),
    region          VARCHAR(100),

    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT county_code_format_chk
        CHECK (county_code ~ '^(00[1-9]|0[1-4][0-9])$'),

    CONSTRAINT county_code_range_chk
        CHECK (
            CAST(county_code AS INTEGER) BETWEEN 1 AND 47
        ),

    CONSTRAINT county_area_chk
        CHECK (
            area_km2 IS NULL OR area_km2 > 0
        ),

    CONSTRAINT county_boundary_valid_chk
        CHECK (
            boundary IS NULL OR ST_IsValid(boundary)
        )
);

CREATE INDEX idx_counties_code
    ON counties(county_code);

CREATE INDEX idx_counties_name
    ON counties(county_name);

CREATE INDEX idx_counties_boundary_gist
    ON counties USING GIST(boundary);

CREATE TRIGGER trg_counties_updated_at
BEFORE UPDATE ON counties
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 4. MACRO DATA
-- ============================================================

CREATE TABLE macro_data (
    id                  BIGSERIAL PRIMARY KEY,

    fiscal_year_id      BIGINT NOT NULL
                        REFERENCES fiscal_years(id)
                        ON UPDATE CASCADE
                        ON DELETE RESTRICT,

    indicator_code      VARCHAR(60) NOT NULL,
    indicator_name      VARCHAR(200) NOT NULL,

    observation_date    DATE,
    period_start        DATE,
    period_end          DATE,

    value_numeric       NUMERIC(20,6) NOT NULL,
    unit                VARCHAR(50) NOT NULL,

    source_name         VARCHAR(200),
    source_url          TEXT,
    notes               TEXT,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT macro_period_chk
        CHECK (
            period_end IS NULL
            OR period_start IS NULL
            OR period_end >= period_start
        )
);

CREATE INDEX idx_macro_data_fiscal_year
    ON macro_data(fiscal_year_id);

CREATE INDEX idx_macro_data_indicator
    ON macro_data(indicator_code);

CREATE INDEX idx_macro_data_observation_date
    ON macro_data(observation_date);

CREATE INDEX idx_macro_data_fiscal_indicator
    ON macro_data(fiscal_year_id, indicator_code);

CREATE INDEX idx_macro_data_indicator_date
    ON macro_data(indicator_code, observation_date);

CREATE TRIGGER trg_macro_data_updated_at
BEFORE UPDATE ON macro_data
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 5. NATIONAL BUDGET
-- ============================================================

CREATE TABLE national_budget (
    id                          BIGSERIAL PRIMARY KEY,

    fiscal_year_id              BIGINT NOT NULL UNIQUE
                                REFERENCES fiscal_years(id)
                                ON UPDATE CASCADE
                                ON DELETE RESTRICT,

    budget_estimate             NUMERIC(20,2) NOT NULL DEFAULT 0,
    supplementary_estimate      NUMERIC(20,2) NOT NULL DEFAULT 0,
    revised_estimate            NUMERIC(20,2) NOT NULL DEFAULT 0,
    actual_expenditure          NUMERIC(20,2) NOT NULL DEFAULT 0,

    recurrent_expenditure       NUMERIC(20,2) NOT NULL DEFAULT 0,
    development_expenditure     NUMERIC(20,2) NOT NULL DEFAULT 0,

    debt_service                NUMERIC(20,2) NOT NULL DEFAULT 0,
    county_transfers            NUMERIC(20,2) NOT NULL DEFAULT 0,

    revenue_forecast            NUMERIC(20,2) NOT NULL DEFAULT 0,
    revenue_actual              NUMERIC(20,2) NOT NULL DEFAULT 0,

    fiscal_deficit              NUMERIC(20,2) NOT NULL DEFAULT 0,

    financing_domestic          NUMERIC(20,2) NOT NULL DEFAULT 0,
    financing_external          NUMERIC(20,2) NOT NULL DEFAULT 0,

    public_debt                 NUMERIC(20,2) NOT NULL DEFAULT 0,

    notes                       TEXT,

    created_at                  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT national_budget_amounts_chk
        CHECK (
            budget_estimate >= 0
            AND supplementary_estimate >= 0
            AND revised_estimate >= 0
            AND actual_expenditure >= 0
            AND recurrent_expenditure >= 0
            AND development_expenditure >= 0
            AND debt_service >= 0
            AND county_transfers >= 0
            AND revenue_forecast >= 0
            AND revenue_actual >= 0
            AND financing_domestic >= 0
            AND financing_external >= 0
            AND public_debt >= 0
        )
);

CREATE INDEX idx_national_budget_fiscal_year
    ON national_budget(fiscal_year_id);

CREATE TRIGGER trg_national_budget_updated_at
BEFORE UPDATE ON national_budget
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 6. COUNTY ALLOCATIONS
-- ============================================================

CREATE TABLE county_allocations (
    id                  BIGSERIAL PRIMARY KEY,

    fiscal_year_id      BIGINT NOT NULL
                        REFERENCES fiscal_years(id)
                        ON UPDATE CASCADE
                        ON DELETE RESTRICT,

    county_id           BIGINT NOT NULL
                        REFERENCES counties(id)
                        ON UPDATE CASCADE
                        ON DELETE RESTRICT,

    allocation_type     VARCHAR(80) NOT NULL,
    sector              VARCHAR(150),

    program_code        VARCHAR(100),
    program_name        VARCHAR(250),

    approved_amount     NUMERIC(20,2) NOT NULL DEFAULT 0,
    revised_amount      NUMERIC(20,2) NOT NULL DEFAULT 0,
    actual_disbursed    NUMERIC(20,2) NOT NULL DEFAULT 0,

    notes               TEXT,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT county_allocation_amounts_chk
        CHECK (
            approved_amount >= 0
            AND revised_amount >= 0
            AND actual_disbursed >= 0
        )
);

CREATE INDEX idx_county_allocations_fiscal_year
    ON county_allocations(fiscal_year_id);

CREATE INDEX idx_county_allocations_county
    ON county_allocations(county_id);

CREATE INDEX idx_county_allocations_type
    ON county_allocations(allocation_type);

CREATE INDEX idx_county_allocations_sector
    ON county_allocations(sector);

CREATE INDEX idx_county_allocations_fiscal_county
    ON county_allocations(fiscal_year_id, county_id);

CREATE INDEX idx_county_allocations_county_type
    ON county_allocations(county_id, allocation_type);

CREATE UNIQUE INDEX uq_county_allocation_program
    ON county_allocations(
        fiscal_year_id,
        county_id,
        allocation_type,
        COALESCE(program_code, ''),
        COALESCE(sector, '')
    );

CREATE TRIGGER trg_county_allocations_updated_at
BEFORE UPDATE ON county_allocations
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 7. TREASURY GAZETTE
-- ============================================================

CREATE TABLE treasury_gazette (
    id                  BIGSERIAL PRIMARY KEY,

    fiscal_year_id      BIGINT NOT NULL
                        REFERENCES fiscal_years(id)
                        ON UPDATE CASCADE
                        ON DELETE RESTRICT,

    gazette_number      VARCHAR(100) NOT NULL UNIQUE,
    gazette_type        VARCHAR(100),

    publication_date    DATE,
    effective_date      DATE,

    title               VARCHAR(500) NOT NULL,
    ministry            VARCHAR(250),

    summary             TEXT,

    source_url          TEXT,
    document_hash       VARCHAR(128),

    metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_treasury_gazette_fiscal_year
    ON treasury_gazette(fiscal_year_id);

CREATE INDEX idx_treasury_gazette_publication_date
    ON treasury_gazette(publication_date);

CREATE INDEX idx_treasury_gazette_type
    ON treasury_gazette(gazette_type);

CREATE INDEX idx_treasury_gazette_metadata
    ON treasury_gazette USING GIN(metadata);

CREATE INDEX idx_treasury_gazette_title_trgm
    ON treasury_gazette USING GIN(title gin_trgm_ops);

CREATE TRIGGER trg_treasury_gazette_updated_at
BEFORE UPDATE ON treasury_gazette
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 8. PARLIAMENTARY RECORDS
-- ============================================================

CREATE TABLE parliamentary_records (
    id                  BIGSERIAL PRIMARY KEY,

    fiscal_year_id      BIGINT NOT NULL
                        REFERENCES fiscal_years(id)
                        ON UPDATE CASCADE
                        ON DELETE RESTRICT,

    house               VARCHAR(30) NOT NULL,
    record_type         VARCHAR(100) NOT NULL,

    sitting_date        DATE,

    session_number      VARCHAR(50),
    document_number     VARCHAR(100),
    bill_number         VARCHAR(100),

    title               VARCHAR(500) NOT NULL,

    committee           VARCHAR(250),
    department          VARCHAR(250),

    status              VARCHAR(100),

    summary             TEXT,

    source_url          TEXT,
    external_id         VARCHAR(150),

    metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT parliamentary_house_chk
        CHECK (
            house IN (
                'National Assembly',
                'Senate',
                'Joint'
            )
        ),

    CONSTRAINT parliamentary_external_id_uq
        UNIQUE (external_id)
);

CREATE INDEX idx_parliamentary_fiscal_year
    ON parliamentary_records(fiscal_year_id);

CREATE INDEX idx_parliamentary_house
    ON parliamentary_records(house);

CREATE INDEX idx_parliamentary_record_type
    ON parliamentary_records(record_type);

CREATE INDEX idx_parliamentary_sitting_date
    ON parliamentary_records(sitting_date);

CREATE INDEX idx_parliamentary_bill_number
    ON parliamentary_records(bill_number);

CREATE INDEX idx_parliamentary_metadata
    ON parliamentary_records USING GIN(metadata);

CREATE INDEX idx_parliamentary_title_trgm
    ON parliamentary_records USING GIN(title gin_trgm_ops);

CREATE TRIGGER trg_parliamentary_records_updated_at
BEFORE UPDATE ON parliamentary_records
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 9. DEFENSE DATA
-- ============================================================

CREATE TABLE defense_data (
    id                          BIGSERIAL PRIMARY KEY,

    fiscal_year_id              BIGINT NOT NULL UNIQUE
                                REFERENCES fiscal_years(id)
                                ON UPDATE CASCADE
                                ON DELETE RESTRICT,

    budget_allocation           NUMERIC(20,2) NOT NULL DEFAULT 0,
    supplementary_allocation    NUMERIC(20,2) NOT NULL DEFAULT 0,
    revised_estimate            NUMERIC(20,2) NOT NULL DEFAULT 0,
    actual_expenditure          NUMERIC(20,2) NOT NULL DEFAULT 0,

    personnel_cost              NUMERIC(20,2) NOT NULL DEFAULT 0,
    operations_maintenance      NUMERIC(20,2) NOT NULL DEFAULT 0,
    development_expenditure     NUMERIC(20,2) NOT NULL DEFAULT 0,
    procurement_expenditure     NUMERIC(20,2) NOT NULL DEFAULT 0,

    active_duty_personnel       BIGINT,
    civilian_personnel          BIGINT,

    source_name                 VARCHAR(250),
    source_url                  TEXT,

    notes                       TEXT,

    created_at                  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT defense_amounts_chk
        CHECK (
            budget_allocation >= 0
            AND supplementary_allocation >= 0
            AND revised_estimate >= 0
            AND actual_expenditure >= 0
            AND personnel_cost >= 0
            AND operations_maintenance >= 0
            AND development_expenditure >= 0
            AND procurement_expenditure >= 0
        ),

    CONSTRAINT defense_personnel_chk
        CHECK (
            active_duty_personnel IS NULL
            OR active_duty_personnel >= 0
        )
);

CREATE INDEX idx_defense_fiscal_year
    ON defense_data(fiscal_year_id);

CREATE INDEX idx_defense_actual_expenditure
    ON defense_data(actual_expenditure);

CREATE TRIGGER trg_defense_data_updated_at
BEFORE UPDATE ON defense_data
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

COMMIT;