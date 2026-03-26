CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"sn" varchar(255) NOT NULL,
	"details" text,
	"materials" varchar(255) NOT NULL,
	"count_items" integer DEFAULT 0,
	"scan_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "serial_numbers" ADD COLUMN "order_id" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serial_numbers" ADD CONSTRAINT "serial_numbers_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;