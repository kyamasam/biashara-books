CREATE TABLE financial_institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    institution_type VARCHAR(50) NOT NULL,
    logo_url TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

ALTER TABLE users
    ADD COLUMN user_type VARCHAR(32) NOT NULL DEFAULT 'MERCHANT',
    ADD COLUMN financial_institution_id UUID REFERENCES financial_institutions(id) ON DELETE SET NULL;

CREATE INDEX idx_users_financial_institution_id ON users(financial_institution_id);
