CREATE TABLE "components" (
	"id" serial PRIMARY KEY NOT NULL,
	"materials" varchar(255) NOT NULL,
	"details" text NOT NULL,
	"count_items" integer DEFAULT 0 NOT NULL,
	"is_batch" boolean DEFAULT false NOT NULL,
	"order_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "details" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "details" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "is_production" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;