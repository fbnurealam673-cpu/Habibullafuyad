-- Adds Facebook / TikTok / Instagram links to every store. Safe to run many times.
-- (The website also adds these columns automatically on first use.)
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN facebook_url VARCHAR(255) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='facebook_url');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN tiktok_url VARCHAR(255) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='tiktok_url');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE stores ADD COLUMN instagram_url VARCHAR(255) NULL','SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME='instagram_url');PREPARE x FROM @s;EXECUTE x;DEALLOCATE PREPARE x;
