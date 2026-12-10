/*
  Warnings:

  - The `theme` column on the `user_settings` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "user_settings" DROP COLUMN "theme",
ADD COLUMN     "theme" TEXT NOT NULL DEFAULT 'original-light';

-- DropEnum
DROP TYPE "Theme";
