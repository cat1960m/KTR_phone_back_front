CREATE TABLE "serial_numbers" (
	"id" serial PRIMARY KEY NOT NULL,
	"sn" varchar(255) NOT NULL,
	"scan_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "serial_numbers" ADD CONSTRAINT "serial_numbers_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;