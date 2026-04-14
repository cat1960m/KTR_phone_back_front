ALTER TABLE "components" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "orders" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "serial_numbers" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "components" CASCADE;--> statement-breakpoint
DROP TABLE "orders" CASCADE;--> statement-breakpoint
DROP TABLE "serial_numbers" CASCADE;--> statement-breakpoint
ALTER TABLE "delete_assignment" DROP CONSTRAINT "delete_assignment_order_id_orders_id_fk";
--> statement-breakpoint
ALTER TABLE "serial_number_ns" DROP CONSTRAINT "serial_number_ns_order_id_orders_id_fk";
--> statement-breakpoint
ALTER TABLE "delete_assignment" ADD CONSTRAINT "delete_assignment_order_id_orderNs_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orderNs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "serial_number_ns" ADD CONSTRAINT "serial_number_ns_order_id_orderNs_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orderNs"("id") ON DELETE cascade ON UPDATE no action;