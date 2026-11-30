-- Manually seeded demo rows used values that do not exist in the Java enums, which makes
-- R2DBC fail to map the entire result set. Map them to the closest valid value.

-- UnitMetrics only applies to 'unit' products; 'count' products carry no metric.
UPDATE products SET unit_metric = 'l' WHERE unit_metric IN ('litre', 'liter', 'litres', 'liters') AND inventory_type = 'unit';
UPDATE products SET unit_metric = NULL WHERE inventory_type = 'count' AND unit_metric IS NOT NULL;
UPDATE products SET unit_metric = NULL WHERE unit_metric NOT IN ('kg', 'l');

-- SaleStatus: pending | completed | failed
UPDATE sales SET sale_status = 'completed' WHERE sale_status::text = 'success';

-- InstitutionType: chama | bank | sacco | loan_apps | others
UPDATE system_loan SET institution_type = 'loan_apps' WHERE institution_type::text = 'mobile_lender';

ALTER TABLE products
    ADD CONSTRAINT chk_products_unit_metric CHECK (unit_metric IS NULL OR unit_metric IN ('kg', 'l'));
