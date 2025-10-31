-- AlterTable
ALTER TABLE `books` ADD COLUMN `status` ENUM('Pending', 'Accept', 'Reject') NOT NULL DEFAULT 'Pending';

-- AlterTable
ALTER TABLE `reviews` ADD COLUMN `reply` TEXT NULL,
    MODIFY `comment` TEXT NOT NULL;
