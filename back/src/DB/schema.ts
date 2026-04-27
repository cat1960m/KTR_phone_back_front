import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  integer,
  boolean,
  real,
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

export const deleteAssignment = pgTable("delete_assignment", {
  id: serial("id").primaryKey(),
  sn: varchar("sn", { length: 255 }).notNull(),
  scanId: integer("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orderNs.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(10),
  email: varchar("email", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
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

export const orderComponents = pgTable("order_components", {
  id: serial("id").primaryKey(),
  position: integer("position").default(10).notNull(),
  materialId: integer("material_id").notNull(),
  countItems: integer("count_items").default(0).notNull(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orderNs.id, { onDelete: "cascade" }),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  number: varchar("number", { length: 255 }).notNull().unique(),
  details: text("details").notNull().notNull(),
  isBatch: boolean("is_batch").default(false).notNull(),
});

export const materialComponentsN = pgTable("material_componentsN", {
  id: serial("id").primaryKey(),
  materialId: integer("material_id")
    .notNull()
    .references(() => materials.id, { onDelete: "cascade" }),
  countItems: integer("count_items").default(0).notNull(),
  parentMaterialId: integer("parent_material_id")
    .notNull()
    .references(() => materials.id, { onDelete: "cascade" }),
});

export const serialNumberNs = pgTable("serial_number_ns", {
  id: serial("id").primaryKey(),
  sn: varchar("sn", { length: 255 }).notNull().unique(),
  scanId: integer("scan_id")
    .notNull()
    .references(() => scans.id, { onDelete: "cascade" }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orderNs.id, { onDelete: "cascade" }),
  materialId: integer("material_id")
    .notNull()
    .references(() => materials.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 255 }).default("new"),
  parentId: integer("parent_id"),
  customerSN: varchar("customer_sn", { length: 255 }),
  supplierSN: varchar("supplier_sn", { length: 255 }),
});

export const serialNumbersRelationsN = relations(
  serialNumberNs,
  ({ one, many }) => ({
    parent: one(serialNumberNs, {
      fields: [serialNumberNs.parentId],
      references: [serialNumberNs.id],
    }),
    children: many(serialNumberNs),
  }),
);

export const batches = pgTable("batches", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  count: integer("count").notNull(),
  serialNumberId: integer("serial_number_id")
    .notNull()
    .references(() => serialNumberNs.id, { onDelete: "cascade" }),
  materialId: integer("material_id")
    .notNull()
    .references(() => materials.id, { onDelete: "cascade" }),
});

export const testGroups = pgTable("test_groups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  isMain: boolean("is_main").notNull(),
  materialId: integer("material_id")
    .notNull()
    .references(() => materials.id, { onDelete: "cascade" }),
});

export const tests = pgTable("tests", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  units: varchar("units", { length: 255 }),
  isOrder: boolean("is_order").notNull(),

  minValue: real("min_value"),
  maxValue: real("max_value"),
  isOkOnly: boolean("is_ok_only").notNull(),

  testGroupId: integer("test_group_id")
    .notNull()
    .references(() => testGroups.id, { onDelete: "cascade" }),
});

export const testResults = pgTable("test_results", {
  id: serial("id").primaryKey(),
  comments: varchar("comments", { length: 255 }),
  value: real("value"),
  isOk: boolean("is_ok"),
  isOkOnly: boolean("is_ok_only").notNull(),
  serialNumberId: integer("serial_number_id")
    .notNull()
    .references(() => serialNumberNs.id, { onDelete: "cascade" }),
  testId: integer("test_id")
    .notNull()
    .references(() => tests.id, { onDelete: "cascade" }),
});

export const testOrderResults = pgTable("test_order_results", {
  id: serial("id").primaryKey(),
  comments: varchar("comments", { length: 255 }),
  value: real("value"),
  isOk: boolean("is_ok"),
  isOkOnly: boolean("is_ok_only").notNull(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orderNs.id, { onDelete: "cascade" }),
  testId: integer("test_id")
    .notNull()
    .references(() => tests.id, { onDelete: "cascade" }),
  materialId: integer("material_id")
    .notNull()
    .references(() => materials.id, { onDelete: "cascade" }),
});
