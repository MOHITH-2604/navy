-- Backfill EditRequest.creatorUsername from User table when creatorName matches username or name
-- Run this in your Postgres database connected to the app's schema.

UPDATE "EditRequest" er
SET "creatorUsername" = u."username"
FROM "User" u
WHERE er."creatorUsername" IS NULL
  AND er."creatorName" IS NOT NULL
  AND (er."creatorName" = u."username" OR er."creatorName" = u."name");

-- Optional: verify how many rows were updated
-- SELECT count(*) FROM "EditRequest" WHERE "creatorUsername" IS NOT NULL;
