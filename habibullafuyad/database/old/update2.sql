-- Run ONCE in phpMyAdmin (SQL tab) on database "freedesh" if you already imported an older version
ALTER TABLE orders ADD COLUMN payment_trx VARCHAR(80) NULL, ADD COLUMN payer_number VARCHAR(20) NULL;
UPDATE stores SET payment_methods='["COD","bKash 01800000000","Nagad 01800000000"]' WHERE slug='demo';
