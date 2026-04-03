import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  integer,
  boolean,
} from "drizzle-orm/pg-core";

import { relations } from "drizzle-orm";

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
  sn: varchar("sn", { length: 255 }).notNull().unique(),
  scanId: integer("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(10),
  status: varchar("status", { length: 255 }).default("new"),
  parentId: integer("parent_id"),
});

export const serialNumbersRelations = relations(
  serialNumbers,
  ({ one, many }) => ({
    parent: one(serialNumbers, {
      fields: [serialNumbers.parentId],
      references: [serialNumbers.id],
    }),
    children: many(serialNumbers),
  }),
);

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  order: varchar("order", { length: 255 }).notNull().unique(),
  details: text("details").default("").notNull(),
  materials: varchar("materials", { length: 255 }).notNull(),
  countItems: integer("count_items").default(0).notNull(),
  isProduction: boolean("is_production").default(false).notNull(),
  status: varchar("status", { length: 255 }).default("in progress").notNull(),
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

export const components = pgTable("components", {
  id: serial("id").primaryKey(),
  materials: varchar("materials", { length: 255 }).notNull(),
  details: text("details").notNull(),
  countItems: integer("count_items").default(0).notNull(),
  isBatch: boolean("is_batch").default(false).notNull(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  number: varchar("number", { length: 255 }).notNull().unique(),
  details: text("details").notNull(),
  isBatch: boolean("is_batch").default(false).notNull(),
});

export const materialComponents = pgTable("material_components", {
  id: serial("id").primaryKey(),
  materialNumber: varchar("materials", { length: 255 }).notNull(),
  countItems: integer("count_items").default(0).notNull(),
  parentMaterialId: varchar("parent_material_id", { length: 255 })
   .notNull()
    .references(() => materials.id, { onDelete: "cascade" }),
});

export const orderComponents = pgTable("order_components", {
  id: serial("id").primaryKey(),
  position: integer("position").default(10).notNull(),
  materialNumber: varchar("materials", { length: 255 }).notNull(),
  countItems: integer("count_items").default(0).notNull(),
  parentOrderId: varchar("parent_order_id", { length: 255 })
    .notNull()
    .references(() => orderNs.id, { onDelete: "cascade" }),
});

export const orderNs = pgTable("orderNs", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 255 }).notNull().unique(),
  isProduction: boolean("is_production").default(false).notNull(),
  status: varchar("status", { length: 255 }).default("in progress").notNull(),
  scanId: integer("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
});
