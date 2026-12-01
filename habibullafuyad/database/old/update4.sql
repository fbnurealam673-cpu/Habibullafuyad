-- Run ONCE in phpMyAdmin (SQL tab, database "freedesh" selected) if you already imported an older version
CREATE TABLE IF NOT EXISTS main_settings (k VARCHAR(60) PRIMARY KEY, v TEXT NULL);
CREATE TABLE IF NOT EXISTS vendor_ledger (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NOT NULL, kind ENUM('received','payout') NOT NULL, amount INT NOT NULL, note VARCHAR(255) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (store_id) REFERENCES stores(id));
ALTER TABLE products MODIFY image TEXT NULL;
INSERT IGNORE INTO main_settings(k,v) VALUES ('site_name','habibullafuyad'),('primary','#1e293b'),('accent','#f97316'),('phone','+8801511325050'),('email','support@habibullafuyad.com');
