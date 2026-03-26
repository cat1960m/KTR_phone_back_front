ALTER TABLE "scans" ALTER COLUMN "data" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "scans" ADD COLUMN "details" text;