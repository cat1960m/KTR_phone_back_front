ALTER TABLE "serial_numbers" DROP CONSTRAINT "serial_numbers_order_id_orders_id_fk";
--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "count_items" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "serial_numbers" ALTER COLUMN "order_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "serial_numbers" ADD CONSTRAINT "serial_numbers_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;