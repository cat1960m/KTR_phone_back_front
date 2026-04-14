ALTER TABLE "material_components" RENAME TO "material_componentsN";--> statement-breakpoint
ALTER TABLE "material_componentsN" DROP CONSTRAINT "material_components_material_id_materials_id_fk";
--> statement-breakpoint
ALTER TABLE "material_componentsN" DROP CONSTRAINT "material_components_parent_material_id_materials_id_fk";
--> statement-breakpoint
ALTER TABLE "material_componentsN" ADD CONSTRAINT "material_componentsN_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "material_componentsN" ADD CONSTRAINT "material_componentsN_parent_material_id_materials_id_fk" FOREIGN KEY ("parent_material_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;