CREATE TABLE "material_components" (
	"id" serial PRIMARY KEY NOT NULL,
	"materials" varchar(255) NOT NULL,
	"count_items" integer DEFAULT 0 NOT NULL,
	"parent_material_number" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "materials" (
	"number" varchar(255) PRIMARY KEY NOT NULL,
	"details" text NOT NULL,
	"is_batch" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "material_components" ADD CONSTRAINT "material_components_parent_material_number_materials_number_fk" FOREIGN KEY ("parent_material_number") REFERENCES "public"."materials"("number") ON DELETE cascade ON UPDATE no action;