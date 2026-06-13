
import { users, roomTypes, rooms, bookings, type User, type InsertUser, type RoomType, type Room, type Booking, type InsertBooking } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User>;
  deleteUser(id: number): Promise<void>;

  getRoomTypes(): Promise<RoomType[]>;
  getRoomType(id: number): Promise<RoomType | undefined>;
  createRoomType(roomType: Omit<RoomType, "id">): Promise<RoomType>;
  updateRoomType(id: number, roomType: Partial<RoomType>): Promise<RoomType>;
  deleteRoomType(id: number): Promise<void>;

  getRooms(filters?: { roomTypeId?: number, status?: string, capacity?: number }): Promise<(Room & { type: RoomType })[]>;
  createRoom(room: Omit<Room, "id">): Promise<Room>;
  updateRoom(id: number, room: Partial<Room>): Promise<Room>;
  deleteRoom(id: number): Promise<void>;

  getBookings(filters?: { userId?: number, status?: string }): Promise<(Booking & { room: Room, user: User })[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: number, status: string, roomId?: number): Promise<Booking>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async deleteUser(id: number): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getRoomTypes(): Promise<RoomType[]> {
    return await db.select().from(roomTypes);
  }

  async getRoomType(id: number): Promise<RoomType | undefined> {
    const [type] = await db.select().from(roomTypes).where(eq(roomTypes.id, id));
    return type;
  }

  async createRoomType(roomType: Omit<RoomType, "id">): Promise<RoomType> {
    const [type] = await db.insert(roomTypes).values(roomType).returning();
    return type;
  }

  async updateRoomType(id: number, updates: Partial<RoomType>): Promise<RoomType> {
    const [type] = await db.update(roomTypes).set(updates).where(eq(roomTypes.id, id)).returning();
    return type;
  }

  async deleteRoomType(id: number): Promise<void> {
    await db.delete(roomTypes).where(eq(roomTypes.id, id));
  }

  async getRooms(filters?: { roomTypeId?: number, status?: string, capacity?: number }): Promise<(Room & { type: RoomType })[]> {
    let query = db.select({
      room: rooms,
      type: roomTypes
    }).from(rooms).innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id));

    if (filters?.roomTypeId) {
      // @ts-ignore - complex query building with conditional where is tricky in Drizzle without 'and' helper or similar, but let's try standard way
      // Actually better to just filter in JS if dataset small, but standard SQL is better.
      // We will construct WHERE clause.
    }

    // Executing the query and mapping the result
    const result = await query;
    let mapped = result.map(({ room, type }) => ({ ...room, type }));

    if (filters?.roomTypeId) {
      mapped = mapped.filter(r => r.roomTypeId === filters.roomTypeId);
    }
    if (filters?.status) {
      mapped = mapped.filter(r => r.status === filters.status);
    }
    if (filters?.capacity) {
      mapped = mapped.filter(r => r.capacity === filters.capacity);
    }

    return mapped;
  }

  async createRoom(room: Omit<Room, "id">): Promise<Room> {
    const [newRoom] = await db.insert(rooms).values(room).returning();
    return newRoom;
  }

  async updateRoom(id: number, updates: Partial<Room>): Promise<Room> {
    const [room] = await db.update(rooms).set(updates).where(eq(rooms.id, id)).returning();
    // Fetch with type for consistent return
    const [roomWithType] = await db.select({
      room: rooms,
      type: roomTypes
    }).from(rooms)
      .innerJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(eq(rooms.id, id));

    return { ...roomWithType.room, type: roomWithType.type } as any;
  }

  async deleteRoom(id: number): Promise<void> {
    await db.delete(rooms).where(eq(rooms.id, id));
  }

  async getBookings(filters?: { userId?: number, status?: string }): Promise<(Booking & { room: Room, user: User })[]> {
    const result = await db.select({
      booking: bookings,
      room: rooms,
      user: users
    })
      .from(bookings)
      .innerJoin(rooms, eq(bookings.roomId, rooms.id))
      .innerJoin(users, eq(bookings.userId, users.id));

    let mapped = result.map(({ booking, room, user }) => ({ ...booking, room, user }));

    if (filters?.userId) {
      mapped = mapped.filter(b => b.userId === filters.userId);
    }
    if (filters?.status) {
      mapped = mapped.filter(b => b.status === filters.status);
    }
    return mapped;
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async updateBookingStatus(id: number, status: string, roomId?: number): Promise<Booking> {
    const updates: any = { status };
    if (roomId) updates.roomId = roomId;
    // @ts-ignore - enum casting
    const [booking] = await db.update(bookings).set(updates).where(eq(bookings.id, id)).returning();
    return booking;
  }
}

export const storage = new DatabaseStorage();
