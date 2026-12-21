import {query} from '@/lib/db';
// Uploaded files are kept in the database when Vercel Blob is not set up. The table is created automatically.
let ready=false;
export async function ensureFiles(){
  if(ready)return;
  await query('CREATE TABLE IF NOT EXISTS media_files (name VARCHAR(80) PRIMARY KEY, mime VARCHAR(40) NOT NULL, data MEDIUMBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
  await query('CREATE TABLE IF NOT EXISTS media (id INT AUTO_INCREMENT PRIMARY KEY, store_id INT NULL, url VARCHAR(255) NOT NULL, name VARCHAR(150) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(store_id))');
  ready=true;
}
