-- Run ONCE in phpMyAdmin (SQL tab) on database "freedesh" if you already imported an older version
ALTER TABLE stores MODIFY hero_image TEXT NULL, ADD COLUMN footer_color VARCHAR(9) NULL, ADD COLUMN ticker TEXT NULL;
ALTER TABLE store_products ADD COLUMN title VARCHAR(200) NULL, ADD COLUMN image TEXT NULL, ADD COLUMN description TEXT NULL;
CREATE TABLE store_pages (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NOT NULL, title VARCHAR(120) NOT NULL, slug VARCHAR(140) NOT NULL, content TEXT NULL, sort_order INT DEFAULT 0, FOREIGN KEY (store_id) REFERENCES stores(id));
