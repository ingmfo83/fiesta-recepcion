import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// Enums
export const invitationStatusEnum = pgEnum("invitation_status", [
  "pending",
  "checked_in",
  "cancelled",
  "no_show",
]);

export const tableShapeEnum = pgEnum("table_shape", [
  "round",
  "square",
  "rectangular",
]);

export const userRoleEnum = pgEnum("user_role", ["admin", "reception", "viewer"]);

// ========== EVENTS ==========
export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  date: timestamp("date"),
  location: text("location"),
  config: jsonb("config").$type<{
    primaryColor?: string;
    logoUrl?: string;
    welcomeMessage?: string;
    totalCapacity?: number;
  }>(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  salonWidth: integer("salon_width").default(1200),
  salonHeight: integer("salon_height").default(800),
  imageUrl: text("image_url"),
primaryColor: text("primary_color").default("#4f46e5"), // Indigo por defecto
});

// ========== TABLES ==========
export const tables = pgTable("tables", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // "Mesa 4"
  section: text("section"), // "Poniente", "Jardín"
  capacity: integer("capacity").notNull(),
  shape: tableShapeEnum("shape").default("round"),
  positionX: integer("position_x").default(100),
positionY: integer("position_y").default(100),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ========== INVITATIONS ==========
export const invitations = pgTable("invitations", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(), // Lo que va en el QR
  groupName: text("group_name").notNull(), // "Familia Pérez"
  partySize: integer("party_size").notNull(),
  individualNames: jsonb("individual_names").$type<string[]>(), // ["Juan", "María", ...]
  tableId: uuid("table_id").references(() => tables.id),
  section: text("section"), // Denormalizado para mostrar rápido
  status: invitationStatusEnum("status").default("pending").notNull(),
  checkedInAt: timestamp("checked_in_at"),
  checkedInBy: text("checked_in_by"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ========== USERS ==========
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").default("reception").notNull(),
  name: text("name"),                          // ← Nuevo campo
  eventId: uuid("event_id").references(() => events.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const eventsRelations = relations(events, ({ many }) => ({
  tables: many(tables),
  invitations: many(invitations),
}));

export const tablesRelations = relations(tables, ({ one, many }) => ({
  event: one(events, {
    fields: [tables.eventId],
    references: [events.id],
  }),
  invitations: many(invitations),
}));

export const invitationsRelations = relations(invitations, ({ one }) => ({
  event: one(events, {
    fields: [invitations.eventId],
    references: [events.id],
  }),
  table: one(tables, {
    fields: [invitations.tableId],
    references: [tables.id],
  }),
}));

export const markers = pgTable("markers", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id").references(() => events.id).notNull(),
  type: text("type").notNull(),
  label: text("label").notNull(),
  positionX: integer("position_x").default(100),
  positionY: integer("position_y").default(100),
  createdAt: timestamp("created_at").defaultNow(),
});