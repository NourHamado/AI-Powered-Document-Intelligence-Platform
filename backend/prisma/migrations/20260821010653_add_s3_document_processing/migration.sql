/*
  Warnings:

  - The `status` column on the `documents` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[s3_key]` on the table `documents` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `s3_key` to the `documents` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('UPLOADING', 'UPLOADED', 'PROCESSING', 'PROCESSED', 'FAILED');

-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "extracted_text" TEXT,
ADD COLUMN     "s3_key" TEXT NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "DocumentStatus" NOT NULL DEFAULT 'UPLOADING',
ALTER COLUMN "file_size" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "documents_s3_key_key" ON "documents"("s3_key");
