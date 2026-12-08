-- Run ONCE in phpMyAdmin (SQL tab) with database "freedesh" selected
USE freedesh;
ALTER TABLE stores ADD COLUMN custom_domain VARCHAR(150) NULL UNIQUE;
INSERT INTO categories(name_en,name_bn,slug) VALUES ('Home & Care','হোম ও কেয়ার','home-care'),('Massagers','ম্যাসাজার','massagers');
UPDATE products SET category_id=(SELECT id FROM categories WHERE slug='massagers') WHERE title_en LIKE '%Massager%' OR title_en LIKE '%Foot%' OR title_en LIKE '%Knee%';
UPDATE products SET category_id=(SELECT id FROM categories WHERE slug='home-care') WHERE category_id IS NULL;
UPDATE stores SET primary_color='#1d4ed8' WHERE slug='demo';
