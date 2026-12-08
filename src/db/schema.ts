import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  boolean,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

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

export const userRoleEnum = pgEnum("user_role", ["admin", "reception"]);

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
  positionX: integer("position_x"),
  positionY: integer("position_y"),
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