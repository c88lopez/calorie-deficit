CREATE TABLE "ai_usage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"model" text NOT NULL,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"cost_usd" numeric(10, 6),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exercise_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"activity" text NOT NULL,
	"met" real,
	"duration_min" real NOT NULL,
	"kcal" real NOT NULL,
	"is_manual_kcal" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "favorites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"label" text NOT NULL,
	"payload" jsonb NOT NULL,
	"use_count" integer DEFAULT 0 NOT NULL,
	"last_used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "food_cache" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" text NOT NULL,
	"fdc_id" bigint,
	"owner_user_id" text,
	"name" text NOT NULL,
	"brand" text,
	"kcal_per_100g" real,
	"serving_sizes" jsonb,
	"macros" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meal_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"source" text NOT NULL,
	"food_cache_id" uuid,
	"description" text NOT NULL,
	"portion_grams" real,
	"servings" real,
	"kcal" real NOT NULL,
	"is_ai_estimate" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meal_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"blob_pathname" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"meal_entry_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"birth_year" integer,
	"height_cm" real,
	"sex" text,
	"activity_level" text,
	"units" text DEFAULT 'metric' NOT NULL,
	"deficit_target_kcal" integer DEFAULT 500 NOT NULL,
	"exercise_share_pct" integer DEFAULT 50 NOT NULL,
	"time_zone" text DEFAULT 'UTC' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weigh_ins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	"weight_kg" real NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "meal_entries" ADD CONSTRAINT "meal_entries_food_cache_id_food_cache_id_fk" FOREIGN KEY ("food_cache_id") REFERENCES "public"."food_cache"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meal_photos" ADD CONSTRAINT "meal_photos_meal_entry_id_meal_entries_id_fk" FOREIGN KEY ("meal_entry_id") REFERENCES "public"."meal_entries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_usage_user_day_idx" ON "ai_usage" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "exercise_entries_user_day_idx" ON "exercise_entries" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "favorites_user_idx" ON "favorites" USING btree ("user_id","kind");--> statement-breakpoint
CREATE UNIQUE INDEX "food_cache_fdc_id_unique" ON "food_cache" USING btree ("fdc_id");--> statement-breakpoint
CREATE INDEX "food_cache_name_idx" ON "food_cache" USING btree ("name");--> statement-breakpoint
CREATE INDEX "meal_entries_user_day_idx" ON "meal_entries" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "meal_photos_user_idx" ON "meal_photos" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "weigh_ins_user_day_unique" ON "weigh_ins" USING btree ("user_id","day");