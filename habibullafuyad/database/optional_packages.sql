-- OPTIONAL. Run only if you want the 4 packages from your screenshot.
-- Old packages are switched off (not deleted). You can change everything later in Admin > Packages.
SET NAMES utf8mb4;
UPDATE packages SET is_active=0;
INSERT INTO packages (name,price,old_price,features_en,sort_order) VALUES
('Basic (Free)',0,NULL,'["সব পণ্যে অর্ডার","নিজের ডোমেইন কানেক্ট","নিজের ৩০টা পণ্য আপলোড","ল্যান্ডিং পেজ টেমপ্লেট"]',1),
('Premium 1 month',490,NULL,'["স্টার্টারের সবকিছু","কম দামে পণ্য, বেশি লাভ","মডারেটর (সহকারী) অ্যাকাউন্ট","ফেক অর্ডার ফিল্টার ও প্রোডাক্ট ফিড"]',2),
('Premium 1 year',1990,NULL,'["স্টার্টারের সবকিছু","কম দামে পণ্য, বেশি লাভ","মডারেটর (সহকারী) অ্যাকাউন্ট","ফেক অর্ডার ফিল্টার ও প্রোডাক্ট ফিড"]',3),
('Business Plus',9800,NULL,'["স্টার্টারের সবকিছু","কম দামে পণ্য, বেশি লাভ","মডারেটর (সহকারী) অ্যাকাউন্ট","ফেক অর্ডার ফিল্টার ও প্রোডাক্ট ফিড"]',4);
