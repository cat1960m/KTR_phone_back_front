ALTER TABLE "batches" DROP CONSTRAINT "batches_serial_number_id_orderNs_id_fk";
--> statement-breakpoint
ALTER TABLE "batches" ADD CONSTRAINT "batches_serial_number_id_serial_number_ns_id_fk" FOREIGN KEY ("serial_number_id") REFERENCES "public"."serial_number_ns"("id") ON DELETE cascade ON UPDATE no action;