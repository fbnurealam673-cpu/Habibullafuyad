-- habibullafuyad-style reseller platform : MySQL 8 schema (Step 1)
CREATE DATABASE IF NOT EXISTS freedesh CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE freedesh;

CREATE TABLE packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  price INT NOT NULL,
  old_price INT NULL,
  features_en JSON NULL,
  features_bn JSON NULL,
  sort_order INT DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1
);

CREATE TABLE districts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name_en VARCHAR(80) NOT NULL,
  name_bn VARCHAR(80) NOT NULL,
  division VARCHAR(40) NOT NULL
);

-- Admins and sellers log in here. Login = email or phone + password.
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','seller') NOT NULL DEFAULT 'seller',
  status ENUM('pending','active','rejected','blocked') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- One store per seller. slug = subdomain (save71 -> save71.yourdomain.com)
CREATE TABLE stores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  slug VARCHAR(60) NOT NULL UNIQUE,
  store_name VARCHAR(120) NOT NULL,
  package_id INT NOT NULL,
  district_id INT NOT NULL,
  referrer_store_id INT NULL,
  approval_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  payment_note VARCHAR(255) NULL,          -- admin notes on manual package payment
  approved_at DATETIME NULL,
  -- seller customization
  brand_name VARCHAR(120) NULL,
  logo_url VARCHAR(255) NULL,
  primary_color VARCHAR(9) DEFAULT '#1d4ed8',
  hero_image VARCHAR(255) NULL,
  hero_title VARCHAR(200) NULL,
  hero_subtitle VARCHAR(255) NULL,
  footer_text VARCHAR(255) NULL,
  contact_phone VARCHAR(20) NULL,
  contact_email VARCHAR(150) NULL,
  contact_address VARCHAR(255) NULL,
  payment_methods JSON NULL,               -- e.g. [{"type":"cod"},{"type":"bkash","number":"01XXXXXXXXX"}]
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id),
  FOREIGN KEY (package_id) REFERENCES packages(id),
  FOREIGN KEY (district_id) REFERENCES districts(id),
  FOREIGN KEY (referrer_store_id) REFERENCES stores(id)
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name_en VARCHAR(100) NOT NULL,
  name_bn VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  image VARCHAR(255) NULL,
  is_active TINYINT(1) DEFAULT 1
);

-- Main catalog managed by admin
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NULL,
  title_en VARCHAR(200) NOT NULL,
  title_bn VARCHAR(200) NULL,
  description_en TEXT NULL,
  description_bn TEXT NULL,
  wholesale_price INT NOT NULL,
  suggested_price INT NULL,
  image VARCHAR(255) NULL,
  gallery JSON NULL,
  in_stock TINYINT(1) DEFAULT 1,
  is_new TINYINT(1) DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Products a seller picked for their own store, with their own selling price
CREATE TABLE store_products (
  store_id INT NOT NULL,
  product_id INT NOT NULL,
  sell_price INT NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (store_id, product_id),
  FOREIGN KEY (store_id) REFERENCES stores(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Customers order WITHOUT login (guest checkout)
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  store_id INT NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_address VARCHAR(255) NOT NULL,
  district_id INT NULL,
  payment_method VARCHAR(30) NOT NULL DEFAULT 'cod',
  status ENUM('pending','confirmed','shipped','delivered','cancelled','returned') DEFAULT 'pending',
  total INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (store_id) REFERENCES stores(id),
  FOREIGN KEY (district_id) REFERENCES districts(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  wholesale_price INT NOT NULL,            -- saved at order time, for seller profit
  sell_price INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Packages
INSERT INTO packages (name, price, old_price, sort_order) VALUES
('E-Commerce Entrepreneur Package', 9999, 29999, 1),
('Mentor Package', 11999, 46000, 2);

-- All 64 districts of Bangladesh
INSERT INTO districts (name_en, name_bn, division) VALUES
('Dhaka','ঢাকা','Dhaka'),('Gazipur','গাজীপুর','Dhaka'),('Narayanganj','নারায়ণগঞ্জ','Dhaka'),
('Narsingdi','নরসিংদী','Dhaka'),('Munshiganj','মুন্সীগঞ্জ','Dhaka'),('Manikganj','মানিকগঞ্জ','Dhaka'),
('Tangail','টাঙ্গাইল','Dhaka'),('Kishoreganj','কিশোরগঞ্জ','Dhaka'),('Faridpur','ফরিদপুর','Dhaka'),
('Rajbari','রাজবাড়ী','Dhaka'),('Gopalganj','গোপালগঞ্জ','Dhaka'),('Madaripur','মাদারীপুর','Dhaka'),
('Shariatpur','শরীয়তপুর','Dhaka'),
('Chattogram','চট্টগ্রাম','Chattogram'),('Cox''s Bazar','কক্সবাজার','Chattogram'),('Cumilla','কুমিল্লা','Chattogram'),
('Feni','ফেনী','Chattogram'),('Brahmanbaria','ব্রাহ্মণবাড়িয়া','Chattogram'),('Noakhali','নোয়াখালী','Chattogram'),
('Lakshmipur','লক্ষ্মীপুর','Chattogram'),('Chandpur','চাঁদপুর','Chattogram'),('Rangamati','রাঙ্গামাটি','Chattogram'),
('Khagrachhari','খাগড়াছড়ি','Chattogram'),('Bandarban','বান্দরবান','Chattogram'),
('Rajshahi','রাজশাহী','Rajshahi'),('Bogura','বগুড়া','Rajshahi'),('Joypurhat','জয়পুরহাট','Rajshahi'),
('Naogaon','নওগাঁ','Rajshahi'),('Natore','নাটোর','Rajshahi'),('Chapainawabganj','চাঁপাইনবাবগঞ্জ','Rajshahi'),
('Pabna','পাবনা','Rajshahi'),('Sirajganj','সিরাজগঞ্জ','Rajshahi'),
('Khulna','খুলনা','Khulna'),('Bagerhat','বাগেরহাট','Khulna'),('Satkhira','সাতক্ষীরা','Khulna'),
('Jashore','যশোর','Khulna'),('Jhenaidah','ঝিনাইদহ','Khulna'),('Magura','মাগুরা','Khulna'),
('Narail','নড়াইল','Khulna'),('Kushtia','কুষ্টিয়া','Khulna'),('Chuadanga','চুয়াডাঙ্গা','Khulna'),
('Meherpur','মেহেরপুর','Khulna'),
('Barishal','বরিশাল','Barishal'),('Bhola','ভোলা','Barishal'),('Jhalokati','ঝালকাঠি','Barishal'),
('Patuakhali','পটুয়াখালী','Barishal'),('Pirojpur','পিরোজপুর','Barishal'),('Barguna','বরগুনা','Barishal'),
('Sylhet','সিলেট','Sylhet'),('Moulvibazar','মৌলভীবাজার','Sylhet'),('Habiganj','হবিগঞ্জ','Sylhet'),
('Sunamganj','সুনামগঞ্জ','Sylhet'),
('Rangpur','রংপুর','Rangpur'),('Dinajpur','দিনাজপুর','Rangpur'),('Gaibandha','গাইবান্ধা','Rangpur'),
('Kurigram','কুড়িগ্রাম','Rangpur'),('Lalmonirhat','লালমনিরহাট','Rangpur'),('Nilphamari','নীলফামারী','Rangpur'),
('Panchagarh','পঞ্চগড়','Rangpur'),('Thakurgaon','ঠাকুরগাঁও','Rangpur'),
('Mymensingh','ময়মনসিংহ','Mymensingh'),('Jamalpur','জামালপুর','Mymensingh'),('Netrokona','নেত্রকোনা','Mymensingh'),
('Sherpur','শেরপুর','Mymensingh');

-- ===== DEMO DATA =====
INSERT INTO users(id,name,phone,email,password_hash,role,status) VALUES
(1,'Admin','01700000000','admin@demo.com','$2a$10$qKT8VGY.WEOAHSAoGTKCyeQtIl8KS4XrsETU03zMSlqzcjv6BqyJu','admin','active'),
(2,'Demo Seller','01800000000','seller@demo.com','$2a$10$ql/BySYnZ7O39pFMzknMhuSfi9qJ0pEY4HxrRj/lyLDpJaUisW3mS','seller','active');
INSERT INTO products(title_en,title_bn,wholesale_price,suggested_price,image) VALUES
('Portable Laptop Stand','পোর্টেবল ল্যাপটপ স্ট্যান্ড',450,650,'https://picsum.photos/seed/fd0/400/300'),
('Lever Basin Mixer','লিভার বেসিন মিক্সার',900,1300,'https://picsum.photos/seed/fd1/400/300'),
('Digital BP Monitor','ডিজিটাল ব্লাড প্রেসার মনিটর',1400,1950,'https://picsum.photos/seed/fd2/400/300'),
('EMS Foot Massager','ইএমএস ফুট ম্যাসাজার',1100,1600,'https://picsum.photos/seed/fd3/400/300'),
('Smart Pocket Massager','স্মার্ট পকেট ম্যাসাজার',700,990,'https://picsum.photos/seed/fd4/400/300'),
('Rechargeable LED Lamp','রিচার্জেবল এলইডি ল্যাম্প',500,780,'https://picsum.photos/seed/fd5/400/300'),
('Knee Support Brace','হাঁটুর সাপোর্ট',350,550,'https://picsum.photos/seed/fd6/400/300'),
('Electric Foot Grinder','ইলেকট্রিক ফুট গ্রাইন্ডার',600,900,'https://picsum.photos/seed/fd7/400/300');
INSERT INTO stores(owner_id,slug,store_name,package_id,district_id,approval_status,approved_at,brand_name,primary_color,hero_title,footer_text,contact_phone,payment_methods) VALUES (2,'demo','Demo Store',1,1,'approved',NOW(),'Demo Store','#ea580c','Welcome to Demo Store','© Demo Store','01800000000','["COD","bKash 01800000000"]');
INSERT INTO store_products(store_id,product_id,sell_price) SELECT 1,id,suggested_price FROM products WHERE id<=6;
-- Run ONCE in phpMyAdmin (SQL tab) with database "freedesh" selected
ALTER TABLE stores ADD COLUMN custom_domain VARCHAR(150) NULL UNIQUE;
INSERT INTO categories(name_en,name_bn,slug) VALUES ('Home & Care','হোম ও কেয়ার','home-care'),('Massagers','ম্যাসাজার','massagers');
UPDATE products SET category_id=(SELECT id FROM categories WHERE slug='massagers') WHERE title_en LIKE '%Massager%' OR title_en LIKE '%Foot%' OR title_en LIKE '%Knee%';
UPDATE products SET category_id=(SELECT id FROM categories WHERE slug='home-care') WHERE category_id IS NULL;
UPDATE stores SET primary_color='#1d4ed8' WHERE slug='demo';
ALTER TABLE orders ADD COLUMN payment_trx VARCHAR(80) NULL, ADD COLUMN payer_number VARCHAR(20) NULL;
UPDATE stores SET payment_methods='["COD","bKash 01800000000","Nagad 01800000000"]' WHERE slug='demo';
ALTER TABLE stores MODIFY hero_image TEXT NULL, ADD COLUMN footer_color VARCHAR(9) NULL, ADD COLUMN ticker TEXT NULL;
ALTER TABLE store_products ADD COLUMN title VARCHAR(200) NULL, ADD COLUMN image TEXT NULL, ADD COLUMN description TEXT NULL;
CREATE TABLE store_pages (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NOT NULL, title VARCHAR(120) NOT NULL, slug VARCHAR(140) NOT NULL, content TEXT NULL, sort_order INT DEFAULT 0, FOREIGN KEY (store_id) REFERENCES stores(id));
CREATE TABLE IF NOT EXISTS main_settings (k VARCHAR(60) PRIMARY KEY, v TEXT NULL);
CREATE TABLE IF NOT EXISTS vendor_ledger (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NOT NULL, kind ENUM('received','payout') NOT NULL, amount INT NOT NULL, note VARCHAR(255) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (store_id) REFERENCES stores(id));
ALTER TABLE products MODIFY image TEXT NULL;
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

-- ===== Page builder pages (the website also creates this automatically) =====
CREATE TABLE IF NOT EXISTS site_pages (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(80) NOT NULL UNIQUE, title VARCHAR(160) NOT NULL, kind VARCHAR(10) NOT NULL DEFAULT 'custom', blocks MEDIUMTEXT NULL, is_published TINYINT(1) NOT NULL DEFAULT 1, show_in_menu TINYINT(1) NOT NULL DEFAULT 0, sort_order INT NOT NULL DEFAULT 0, meta_description VARCHAR(300) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4;
