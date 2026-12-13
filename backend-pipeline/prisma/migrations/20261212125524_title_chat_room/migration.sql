/*
  Warnings:

  - Added the required column `title` to the `chat_rooms` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "chat_rooms" ADD COLUMN     "title" TEXT NOT NULL;
