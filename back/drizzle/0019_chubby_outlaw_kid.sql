CREATE TABLE "serial_number_ns" (
	"id" serial PRIMARY KEY NOT NULL,
	"sn" varchar(255) NOT NULL,
	"scan_id" integer NOT NULL,
	"order_id" integer NOT NULL,
	"material_id" integer NOT NULL,
	"status" varchar(255) DEFAULT 'new',
	"parent_id" integer,
	CONSTRAINT "serial_number_ns_sn_unique" UNIQUE("sn")
);
--> statement-breakpoint
ALTER TABLE "order_components" DROP CONSTRAINT "order_components_parent_order_id_orderNs_id_fk";
--> statement-breakpoint
ALTER TABLE "material_components" ALTER COLUMN "parent_material_id" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "material_components" ADD COLUMN "material_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "order_components" ADD COLUMN "material_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "order_components" ADD COLUMN "order_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "serial_number_ns" ADD CONSTRAINT "serial_number_ns_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serial_number_ns" ADD CONSTRAINT "serial_number_ns_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serial_number_ns" ADD CONSTRAINT "serial_number_ns_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "material_components" ADD CONSTRAINT "material_components_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_components" ADD CONSTRAINT "order_components_order_id_orderNs_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orderNs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "material_components" DROP COLUMN "materials";--> statement-breakpoint
ALTER TABLE "order_components" DROP COLUMN "materials";--> statement-breakpoint
ALTER TABLE "order_components" DROP COLUMN "parent_order_id";