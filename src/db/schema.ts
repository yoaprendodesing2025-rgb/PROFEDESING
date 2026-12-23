import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Usuarios registrados. El rol "admin" puede gestionar usuarios y videos.
// La suscripcion se controla con subscriptionEnd: el usuario solo puede ver
// videos mientras subscriptionEnd sea futuro y isActive sea true.
// ---------------------------------------------------------------------------
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"), // "admin" | "user"
  isActive: boolean("is_active").notNull().default(true),
  // Meses de suscripcion asignados por el administrador (1 a 12)
  subscriptionMonths: integer("subscription_months").notNull().default(0),
  subscriptionStart: timestamp("subscription_start"),
  subscriptionEnd: timestamp("subscription_end"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Videos privados alojados en YouTube (solo se guarda el ID de YouTube).
// Solo los usuarios registrados con suscripcion activa pueden verlos.
// ---------------------------------------------------------------------------
export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  youtubeId: text("youtube_id").notNull(),
  category: text("category").notNull().default("General"),
  isActive: boolean("is_active").notNull().default(true),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Video = typeof videos.$inferSelect;
export type NewVideo = typeof videos.$inferInsert;
