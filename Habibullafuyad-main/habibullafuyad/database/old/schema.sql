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
('habibullafuyad Mentor Package', 11999, 46000, 2);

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
