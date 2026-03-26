CREATE TABLE "delete_assignment" (
	"id" serial PRIMARY KEY NOT NULL,
	"sn" varchar(255) NOT NULL,
	"scan_id" integer NOT NULL,
	"order_id" integer NOT NULL,
	"position" integer DEFAULT 10 NOT NULL,
	"email" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "delete_assignment" ADD CONSTRAINT "delete_assignment_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "delete_assignment" ADD CONSTRAINT "delete_assignment_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;