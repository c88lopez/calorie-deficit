import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * user_id columns hold the auth provider's user id (ME-104). There is no local
 * users table — the provider is the source of truth for identity; we only key
 * data by its id. Every per-user table indexes (user_id, day) because all
 * reads are "this user's day".
 */

/** One row per user: body stats and budget settings (ME-105, ME-106). */
export const profiles = pgTable("profiles", {
  userId: text("user_id").primaryKey(),
  birthYear: integer("birth_year"),
  heightCm: real("height_cm"),
  sex: text("sex", { enum: ["male", "female"] }),
  activityLevel: text("activity_level", {
    enum: ["sedentary", "light", "moderate", "active", "very_active"],
  }),
  units: text("units", { enum: ["metric", "imperial"] })
    .notNull()
    .default("metric"),
  deficitTargetKcal: integer("deficit_target_kcal").notNull().default(500),
  exerciseSharePct: integer("exercise_share_pct").notNull().default(50),
  timeZone: text("time_zone").notNull().default("UTC"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Daily weigh-ins; one per user per local day, latest wins (ME-110). */
export const weighIns = pgTable(
  "weigh_ins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    day: date("day").notNull(),
    weightKg: real("weight_kg").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("weigh_ins_user_day_unique").on(t.userId, t.day)],
);

/**
 * Shared food catalog (ME-107): USDA seed + cache-aside of API selections,
 * plus user-created custom foods (ownerUserId set). Not per-user data —
 * everyone reads it; custom rows are only offered to their owner.
 */
export const foodCache = pgTable(
  "food_cache",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    source: text("source", { enum: ["usda_seed", "usda_api", "custom"] }).notNull(),
    fdcId: bigint("fdc_id", { mode: "number" }),
    ownerUserId: text("owner_user_id"),
    name: text("name").notNull(),
    brand: text("brand"),
    kcalPer100g: real("kcal_per_100g"),
    servingSizes: jsonb("serving_sizes").$type<{ label: string; grams: number }[]>(),
    macros: jsonb("macros").$type<{ proteinG?: number; fatG?: number; carbsG?: number }>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("food_cache_fdc_id_unique").on(t.fdcId),
    index("food_cache_name_idx").on(t.name),
  ],
);

/** A logged food item (ME-108); AI drafts only land here after confirmation (ME-113). */
export const mealEntries = pgTable(
  "meal_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    day: date("day").notNull(),
    loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
    source: text("source", {
      enum: ["search", "favorite", "ai_photo", "ai_text", "custom"],
    }).notNull(),
    foodCacheId: uuid("food_cache_id").references(() => foodCache.id),
    description: text("description").notNull(),
    portionGrams: real("portion_grams"),
    servings: real("servings"),
    kcal: real("kcal").notNull(),
    isAiEstimate: boolean("is_ai_estimate").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("meal_entries_user_day_idx").on(t.userId, t.day)],
);

/** Uploaded meal photos in Vercel Blob (ME-115); entry link set after confirmation. */
export const mealPhotos = pgTable(
  "meal_photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    blobPathname: text("blob_pathname").notNull(),
    status: text("status", { enum: ["pending", "analyzed", "confirmed"] })
      .notNull()
      .default("pending"),
    mealEntryId: uuid("meal_entry_id").references(() => mealEntries.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("meal_photos_user_idx").on(t.userId, t.createdAt)],
);

/** A logged workout (ME-117); kcal from MET math or manual override. */
export const exerciseEntries = pgTable(
  "exercise_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    day: date("day").notNull(),
    loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
    activity: text("activity").notNull(),
    met: real("met"),
    durationMin: real("duration_min").notNull(),
    kcal: real("kcal").notNull(),
    isManualKcal: boolean("is_manual_kcal").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("exercise_entries_user_day_idx").on(t.userId, t.day)],
);

/** One-tap re-log presets for meals and workouts (ME-108, ME-117). */
export const favorites = pgTable(
  "favorites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    kind: text("kind", { enum: ["meal", "exercise"] }).notNull(),
    label: text("label").notNull(),
    payload: jsonb("payload").notNull(),
    useCount: integer("use_count").notNull().default(0),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("favorites_user_idx").on(t.userId, t.kind)],
);

/** One row per AI analysis, for quotas and cost tracking (ME-113, ME-116). */
export const aiUsage = pgTable(
  "ai_usage",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    day: date("day").notNull(),
    kind: text("kind", { enum: ["photo", "text"] }).notNull(),
    model: text("model").notNull(),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    costUsd: numeric("cost_usd", { precision: 10, scale: 6 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("ai_usage_user_day_idx").on(t.userId, t.day)],
);
