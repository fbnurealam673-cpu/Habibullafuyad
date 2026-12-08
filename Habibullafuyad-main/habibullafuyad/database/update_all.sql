-- Safe to run more than once. Select database freedesh (or just Import this file).
CREATE DATABASE IF NOT EXISTS freedesh;
USE freedesh;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE orders ADD COLUMN payment_trx VARCHAR(80) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='orders' AND COLUMN_NAME='payment_trx');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE orders ADD COLUMN payer_number VARCHAR(20) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='orders' AND COLUMN_NAME='payer_number');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN custom_domain VARCHAR(150) NULL UNIQUE','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='custom_domain');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN footer_color VARCHAR(9) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='footer_color');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN ticker TEXT NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='ticker');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE store_products ADD COLUMN title VARCHAR(200) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='store_products' AND COLUMN_NAME='title');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE store_products ADD COLUMN image TEXT NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='store_products' AND COLUMN_NAME='image');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE store_products ADD COLUMN description TEXT NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='store_products' AND COLUMN_NAME='description');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
ALTER TABLE stores MODIFY hero_image TEXT NULL;
ALTER TABLE products MODIFY image TEXT NULL;
CREATE TABLE IF NOT EXISTS store_pages (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NOT NULL, title VARCHAR(120) NOT NULL, slug VARCHAR(140) NOT NULL, content TEXT NULL, sort_order INT DEFAULT 0, FOREIGN KEY (store_id) REFERENCES stores(id));
CREATE TABLE IF NOT EXISTS main_settings (k VARCHAR(60) PRIMARY KEY, v TEXT NULL);
CREATE TABLE IF NOT EXISTS vendor_ledger (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NOT NULL, kind ENUM('received','payout') NOT NULL, amount INT NOT NULL, note VARCHAR(255) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (store_id) REFERENCES stores(id));
INSERT IGNORE INTO main_settings(k,v) VALUES ('site_name','habibullafuyad'),('primary','#1e293b'),('accent','#f97316'),('phone','+8801511325050'),('email','support@habibullafuyad.com');
CREATE TABLE IF NOT EXISTS media (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NULL, url VARCHAR(255) NOT NULL, name VARCHAR(150) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(store_id));
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN meta_title VARCHAR(160) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='meta_title');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN meta_description VARCHAR(300) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='meta_description');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-1.svg','Blue wave' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-1.svg');
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-2.svg','Violet pink' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-2.svg');
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-3.svg','Green fresh' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-3.svg');
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-4.svg','Sunset orange' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-4.svg');
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-5.svg','Night blue' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-5.svg');
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-6.svg','Rose sunset' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-6.svg');
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-7.svg','Teal mint' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-7.svg');
INSERT INTO media(store_id,url,name) SELECT NULL,'/uploads/gallery-8.svg','Indigo glow' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM media WHERE url='/uploads/gallery-8.svg');

-- (The website also adds these columns automatically on first use.)
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN facebook_url VARCHAR(255) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='facebook_url');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN tiktok_url VARCHAR(255) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='tiktok_url');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN instagram_url VARCHAR(255) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='instagram_url');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;

-- ===== Page builder pages (the website also creates this automatically) =====
CREATE TABLE IF NOT EXISTS site_pages (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(80) NOT NULL UNIQUE, title VARCHAR(160) NOT NULL, kind VARCHAR(10) NOT NULL DEFAULT 'custom', blocks MEDIUMTEXT NULL, is_published TINYINT(1) NOT NULL DEFAULT 1, show_in_menu TINYINT(1) NOT NULL DEFAULT 0, sort_order INT NOT NULL DEFAULT 0, meta_description VARCHAR(300) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4;
