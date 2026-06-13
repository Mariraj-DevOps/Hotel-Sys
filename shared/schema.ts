
import { pgTable, text, serial, integer, boolean, timestamp, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", ["USER", "ADMIN"]);
export const roomStatusEnum = pgEnum("room_status", ["AVAILABLE", "BOOKED", "OCCUPIED", "MAINTENANCE"]);
export const bookingStatusEnum = pgEnum("booking_status", ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(), // email used as username
  password: text("password").notNull(),
  role: userRoleEnum("role").default("USER").notNull(),

  // Personal Info
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: date("date_of_birth"), // optional in spec? spec says "dateOfBirth", "gender (optional)". Let's make essential ones required.
  gender: text("gender"),
  nationality: text("nationality").notNull(),
  phoneNumber: text("phone_number").notNull(),

  // Address
  streetAddress: text("street_address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code").notNull(),
  country: text("country").notNull(),

  // Emergency Contact
  emergencyName: text("emergency_name").notNull(),
  emergencyRelationship: text("emergency_relationship").notNull(),
  emergencyPhone: text("emergency_phone").notNull(),

  createdAt: timestamp("created_at").defaultNow(),
});

export const roomTypes = pgTable("room_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Normal, Semi Deluxe, Deluxe, Ultra Deluxe
  description: text("description").notNull(),
  pricePerPerson: integer("price_per_person").notNull(),
  features: text("features").array(), // Array of strings for features
  images: text("images").array(), // Multiple image URLs
  capacity: integer("capacity").notNull(), // 4 or 8
});

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  roomNumber: text("room_number").notNull().unique(),
  roomTypeId: integer("room_type_id").references(() => roomTypes.id).notNull(),
  status: roomStatusEnum("status").default("AVAILABLE").notNull(),
  capacity: integer("capacity").notNull(), // 4 or 8
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  roomId: integer("room_id").references(() => rooms.id).notNull(),
  checkInDate: date("check_in_date").notNull(), // Storing as date string YYYY-MM-DD
  checkOutDate: date("check_out_date").notNull(),
  checkInTime: text("check_in_time").notNull(), // HH:MM
  checkOutTime: text("check_out_time").notNull(),
  numberOfPersons: integer("number_of_persons").notNull(),
  totalPrice: integer("total_price").notNull(),
  status: bookingStatusEnum("status").default("CONFIRMED").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const roomTypesRelations = relations(roomTypes, ({ many }) => ({
  rooms: many(rooms),
}));

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  type: one(roomTypes, {
    fields: [rooms.roomTypeId],
    references: [roomTypes.id],
  }),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  room: one(rooms, {
    fields: [bookings.roomId],
    references: [rooms.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertRoomTypeSchema = createInsertSchema(roomTypes).omit({ id: true });
export const insertRoomSchema = createInsertSchema(rooms).omit({ id: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type RoomType = typeof roomTypes.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
