const mysql=require('mysql2/promise'),bcrypt=require('bcryptjs');
(async()=>{
  const c=await mysql.createConnection({host:process.env.DB_HOST,user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME});
  await c.execute("INSERT IGNORE INTO users(name,phone,email,password_hash,role,status) VALUES('Admin','01700000000','admin@demo.com',?,'admin','active')",[await bcrypt.hash('admin123',10)]);
  const [[{n}]]=await c.query('SELECT COUNT(*) n FROM products');
  if(!n)for(const [i,[t,b,w,s]] of ['Portable Laptop Stand,আলট্রা ল্যাপটপ স্ট্যান্ড,450,650','Lever Basin Mixer,বেসিন মিক্সার,900,1300','Digital BP Monitor,ব্লাড প্রেসার মনিটর,1400,1950','EMS Foot Massager,ফুট ম্যাসাজার,1100,1600','Smart Pocket Massager,পকেট ম্যাসাজার,700,990','Rechargeable LED Lamp,এলইডি ল্যাম্প,500,780'].map(x=>x.split(',')).entries())
    await c.execute('INSERT INTO products(title_en,title_bn,wholesale_price,suggested_price,image) VALUES(?,?,?,?,?)',[t,b,w,s,`https://picsum.photos/seed/fd${i}/400/300`]);
  console.log('Seeded. Admin: admin@demo.com / admin123');process.exit();
})();
