CREATE TABLE "test_order_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"comments" varchar(255),
	"value" real,
	"order_id" integer NOT NULL,
	"test_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tests" RENAME COLUMN "type" TO "is_order";--> statement-breakpoint
ALTER TABLE "test_order_results" ADD CONSTRAINT "test_order_results_order_id_orderNs_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orderNs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_order_results" ADD CONSTRAINT "test_order_results_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;