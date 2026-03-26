CREATE TABLE "scans" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"data" text,
	"created_at" timestamp DEFAULT now(),
);
