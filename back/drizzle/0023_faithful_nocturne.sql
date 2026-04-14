ALTER TABLE "batches" RENAME COLUMN "order_id" TO "serial_number_id";--> statement-breakpoint
ALTER TABLE "batches" DROP CONSTRAINT "batches_order_id_orderNs_id_fk";
--> statement-breakpoint
ALTER TABLE "batches" ADD CONSTRAINT "batches_serial_number_id_orderNs_id_fk" FOREIGN KEY ("serial_number_id") REFERENCES "public"."orderNs"("id") ON DELETE cascade ON UPDATE no action;