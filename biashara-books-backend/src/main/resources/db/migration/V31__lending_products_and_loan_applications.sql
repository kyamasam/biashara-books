CREATE TABLE lending_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    financial_institution_id UUID NOT NULL REFERENCES financial_institutions(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    interest_rate NUMERIC(5,2) NOT NULL,
    min_amount NUMERIC(12,2) NOT NULL,
    max_amount NUMERIC(12,2) NOT NULL,
    min_tenor_months INT NOT NULL,
    max_tenor_months INT NOT NULL,
    min_health_score NUMERIC(5,2) NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_lending_products_amount CHECK (min_amount > 0 AND max_amount >= min_amount),
    CONSTRAINT chk_lending_products_tenor CHECK (min_tenor_months > 0 AND max_tenor_months >= min_tenor_months)
);

CREATE INDEX idx_lending_products_financial_institution_id ON lending_products(financial_institution_id);

CREATE TABLE loan_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES business(id) ON DELETE CASCADE,
    applicant_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    financial_institution_id UUID NOT NULL REFERENCES financial_institutions(id) ON DELETE CASCADE,
    lending_product_id UUID NOT NULL REFERENCES lending_products(id) ON DELETE CASCADE,
    amount NUMERIC(12,2) NOT NULL,
    tenor_months INT NOT NULL,
    purpose VARCHAR(255),
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    consent_given BOOLEAN NOT NULL,
    consent_given_at TIMESTAMP,
    score_at_application NUMERIC(7,2),
    loan_limit_at_application NUMERIC(14,2),
    lender_notes TEXT,
    decision_reason TEXT,
    offer_amount NUMERIC(12,2),
    offer_tenor_months INT,
    offer_interest_rate NUMERIC(5,2),
    decided_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    decided_at TIMESTAMP,
    system_loan_id UUID REFERENCES system_loan(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_loan_applications_business_id ON loan_applications(business_id);
CREATE INDEX idx_loan_applications_financial_institution_id ON loan_applications(financial_institution_id);
CREATE INDEX idx_loan_applications_status ON loan_applications(status);

-- At most one open application per business per product
CREATE UNIQUE INDEX uq_loan_applications_open_per_product
    ON loan_applications(business_id, lending_product_id)
    WHERE status IN ('PENDING', 'MODIFICATION_REQUESTED');
