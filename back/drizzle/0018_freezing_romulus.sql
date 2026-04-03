CREATE TABLE "order_components" (
	"id" serial PRIMARY KEY NOT NULL,
	"position" integer DEFAULT 10 NOT NULL,
	"materials" varchar(255) NOT NULL,
	"count_items" integer DEFAULT 0 NOT NULL,
	"parent_order_id" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orderNs" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_number" varchar(255) NOT NULL,
	"is_production" boolean DEFAULT false NOT NULL,
	"status" varchar(255) DEFAULT 'in progress' NOT NULL,
	"scan_id" integer NOT NULL,
	CONSTRAINT "orderNs_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
ALTER TABLE "material_components" DROP CONSTRAINT "material_components_parent_material_number_materials_number_fk";
--> statement-breakpoint
/* 
    Unfortunately in current drizzle-kit version we can't automatically get name for primary key.
    We are working on making it available!

    Meanwhile you can:
        1. Check pk name in your database, by running
            SELECT constraint_name FROM information_schema.table_constraints
            WHERE table_schema = 'public'
                AND table_name = 'materials'
                AND constraint_type = 'PRIMARY KEY';
        2. Uncomment code below and paste pk name manually
        
    Hope to release this update as soon as possible
*/

-- ALTER TABLE "materials" DROP CONSTRAINT "<constraint_name>";--> statement-breakpoint
ALTER TABLE "material_components" ADD COLUMN "parent_material_id" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "materials" ADD COLUMN "id" serial PRIMARY KEY NOT NULL;--> statement-breakpoint
ALTER TABLE "serial_numbers" ADD COLUMN "status" varchar(255) DEFAULT 'new';--> statement-breakpoint
ALTER TABLE "order_components" ADD CONSTRAINT "order_components_parent_order_id_orderNs_id_fk" FOREIGN KEY ("parent_order_id") REFERENCES "public"."orderNs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orderNs" ADD CONSTRAINT "orderNs_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "material_components" ADD CONSTRAINT "material_components_parent_material_id_materials_id_fk" FOREIGN KEY ("parent_material_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "material_components" DROP COLUMN "parent_material_number";--> statement-breakpoint
ALTER TABLE "materials" ADD CONSTRAINT "materials_number_unique" UNIQUE("number");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_order_unique" UNIQUE("order");--> statement-breakpoint
ALTER TABLE "serial_numbers" ADD CONSTRAINT "serial_numbers_sn_unique" UNIQUE("sn");