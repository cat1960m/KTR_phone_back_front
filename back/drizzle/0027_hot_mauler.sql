CREATE TABLE "test_groups" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"is_main" boolean NOT NULL,
	"material_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "test_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"comments" varchar(255),
	"min_value" real DEFAULT 0,
	"serial_number_id" integer NOT NULL,
	"test_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tests" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"units" varchar(255),
	"type" varchar(255) NOT NULL,
	"min_value" real DEFAULT 0,
	"max_value" real DEFAULT 0,
	"test_group_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "test_groups" ADD CONSTRAINT "test_groups_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_serial_number_id_serial_number_ns_id_fk" FOREIGN KEY ("serial_number_id") REFERENCES "public"."serial_number_ns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tests" ADD CONSTRAINT "tests_test_group_id_test_groups_id_fk" FOREIGN KEY ("test_group_id") REFERENCES "public"."test_groups"("id") ON DELETE cascade ON UPDATE no action;