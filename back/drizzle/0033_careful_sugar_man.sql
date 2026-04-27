ALTER TABLE "tests" ALTER COLUMN "min_value" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "tests" ALTER COLUMN "max_value" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "test_order_results" ADD COLUMN "is_ok" boolean;--> statement-breakpoint
ALTER TABLE "test_order_results" ADD COLUMN "is_ok_only" boolean NOT NULL;--> statement-breakpoint
ALTER TABLE "test_results" ADD COLUMN "is_ok" boolean;--> statement-breakpoint
ALTER TABLE "test_results" ADD COLUMN "is_ok_only" boolean NOT NULL;--> statement-breakpoint
ALTER TABLE "tests" ADD COLUMN "is_ok_only" boolean NOT NULL;