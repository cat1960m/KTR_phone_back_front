import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const scans = pgTable("scans", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull(),
  data: text("data").notNull(),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const serialNumbers = pgTable("serial_numbers", {
  id: serial("id").primaryKey(),
  sn: varchar("sn", { length: 255 }).notNull(),
  scanId: integer("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(10),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  number: varchar("sn", { length: 255 }).notNull(),
  details: text("details"),
  materials: varchar("materials", { length: 255 }).notNull(),
  countItems: integer("count_items").default(0).notNull(),
  scanId: integer("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
});

export const deleteAssignment = pgTable("delete_assignment", {
  id: serial("id").primaryKey(),
  sn: varchar("sn", { length: 255 }).notNull(),
  scanId: integer("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(10),
  email: varchar("email", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
