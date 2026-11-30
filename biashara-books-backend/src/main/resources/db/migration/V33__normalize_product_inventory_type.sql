-- Rows inserted outside the API (e.g. manual demo seeds) used 'finite', which is not a
-- valid InventoryTypes value and breaks R2DBC mapping for the whole product list.
UPDATE products SET inventory_type = 'count' WHERE inventory_type NOT IN ('unit', 'count');
UPDATE products SET inventory_category = 'physical' WHERE inventory_category NOT IN ('physical', 'service');

ALTER TABLE products
    ADD CONSTRAINT chk_products_inventory_type CHECK (inventory_type IN ('unit', 'count'));
ALTER TABLE products
    ADD CONSTRAINT chk_products_inventory_category CHECK (inventory_category IN ('physical', 'service'));
