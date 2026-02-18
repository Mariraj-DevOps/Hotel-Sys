
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  // -- Room Types --
  app.get(api.roomTypes.list.path, async (req, res) => {
    const types = await storage.getRoomTypes();
    res.json(types);
  });

  app.get(api.roomTypes.get.path, async (req, res) => {
    const type = await storage.getRoomType(Number(req.params.id));
    if (!type) return res.status(404).json({ message: "Room type not found" });
    res.json(type);
  });

  app.post(api.roomTypes.create.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    const input = api.roomTypes.create.input.parse(req.body);
    const type = await storage.createRoomType(input);
    res.status(201).json(type);
  });

  app.put(api.roomTypes.update.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    const input = api.roomTypes.update.input.parse(req.body);
    const type = await storage.updateRoomType(Number(req.params.id), input);
    res.json(type);
  });

  app.delete(api.roomTypes.delete.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    await storage.deleteRoomType(Number(req.params.id));
    res.sendStatus(204);
  });

  // -- Rooms --
  app.get(api.rooms.list.path, async (req, res) => {
    const filters = {
      roomTypeId: req.query.roomTypeId ? Number(req.query.roomTypeId) : undefined,
      status: req.query.status as string | undefined
    };
    const rooms = await storage.getRooms(filters);
    res.json(rooms);
  });

  app.post(api.rooms.create.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    const input = api.rooms.create.input.parse(req.body);
    const room = await storage.createRoom(input);
    res.status(201).json(room);
  });

  app.put(api.rooms.update.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    const input = api.rooms.update.input.parse(req.body);
    const room = await storage.updateRoom(Number(req.params.id), input);
    res.json(room);
  });

  app.delete(api.rooms.delete.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    await storage.deleteRoom(Number(req.params.id));
    res.sendStatus(204);
  });


  // -- Bookings --
  app.get(api.bookings.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    
    const user = req.user as any;
    let filters: any = {};
    
    if (user.role !== "ADMIN") {
      filters.userId = user.id;
    } else {
      if (req.query.userId) filters.userId = Number(req.query.userId);
    }
    
    if (req.query.status) filters.status = req.query.status as string;

    const bookings = await storage.getBookings(filters);
    res.json(bookings);
  });

  app.post(api.bookings.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    
    try {
      const input = api.bookings.create.input.parse(req.body);
      
      // Basic Overbooking Check
      // In a real app, this should be a transaction with locking.
      // For this demo, we check if room is available in the date range.
      // BUT, the requirement says "Automatically mark room BOOKED after reservation".
      // This implies rooms are booked per day, OR a room becomes unavailable for the duration.
      // The schema has 'status' on Room. If a room is BOOKED, it's booked.
      // This implies a simpler model where a room status reflects its current state, OR we rely on bookings to determine availability.
      // Requirement: "Automatically mark room BOOKED after reservation"
      
      // Let's mark the room as BOOKED.
      // And also check if room status is AVAILABLE before booking.
      
      const room = (await storage.getRooms({ roomTypeId: input.roomId })).find(r => r.id === input.roomId); // Get specific room? No, input has roomId.
      // Actually input.roomId is a specific room.
      // Wait, user selects "Room Type". "System must check available rooms".
      // The input to POST /bookings usually includes roomType, and backend assigns a room?
      // Or user selects a specific room?
      // Spec: "User selects: checkIn, checkOut, roomType... System must: Check available rooms... Prevent overbooking"
      // So the Frontend should probably send `roomTypeId`, and Backend finds a free room.
      // BUT, `insertBookingSchema` expects `roomId`.
      // Let's assume the frontend does the availability check and picks a room, or we handle it here.
      // Let's stick to the schema: if `roomId` is passed, we book that room. 
      // Ideally, we should pick a room if `roomTypeId` is passed.
      // Let's assume the frontend will fetch available rooms and pass a `roomId`.
      
      // Check if room is available
      const roomCheck = (await storage.getRooms()).find(r => r.id === input.roomId);
      if (!roomCheck || roomCheck.status !== "AVAILABLE") {
         return res.status(400).json({ message: "Room is not available" });
      }

      const booking = await storage.createBooking({ ...input, userId: (req.user as any).id });
      
      // Update room status
      await storage.updateRoom(input.roomId, { status: "BOOKED" });
      
      res.status(201).json(booking);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e);
      } else {
        throw e;
      }
    }
  });

  app.put(api.bookings.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    
    const { status } = req.body;
    const bookingId = Number(req.params.id);
    const booking = await storage.updateBookingStatus(bookingId, status);
    
    // If checking out, free the room?
    // "Manually change: AVAILABLE, BOOKED, OCCUPIED, CHECKED_OUT" - User prompt
    // "Admin must be able to: Force checkout"
    
    if (status === "CHECKED_OUT" || status === "CANCELLED") {
       // Free the room
       // We need to find the room ID from the booking.
       const fullBooking = (await storage.getBookings()).find(b => b.id === bookingId);
       if (fullBooking) {
         await storage.updateRoom(fullBooking.roomId, { status: "AVAILABLE" });
       }
    } else if (status === "CHECKED_IN") {
       const fullBooking = (await storage.getBookings()).find(b => b.id === bookingId);
       if (fullBooking) {
         await storage.updateRoom(fullBooking.roomId, { status: "OCCUPIED" });
       }
    }

    res.json(booking);
  });

  // Seed Data Endpoint (Hidden)
  app.post("/api/seed", async (req, res) => {
     if (process.env.NODE_ENV === "production") return res.sendStatus(404);
     
     // Create Admin
     const adminPass = await hashPassword("admin123");
     await storage.createUser({
       username: "admin@hotel.com",
       password: adminPass,
       role: "ADMIN",
       firstName: "Super",
       lastName: "Admin",
       nationality: "World",
       phoneNumber: "1234567890",
       streetAddress: "1 Admin St",
       city: "Admin City",
       state: "Admin State",
       postalCode: "00000",
       country: "Adminland",
       emergencyName: "Emergency Admin",
       emergencyRelationship: "Self",
       emergencyPhone: "911",
       dateOfBirth: "1990-01-01",
       gender: "Other"
     });

     // Create 5 Demo Users
     for (let i = 1; i <= 5; i++) {
        const userPass = await hashPassword("user123");
        await storage.createUser({
          username: `user${i}@test.com`,
          password: userPass,
          role: "USER",
          firstName: `User${i}`,
          lastName: "Demo",
          nationality: "DemoLand",
          phoneNumber: `555-000-${i}`,
          streetAddress: `${i} User Lane`,
          city: "Demo City",
          state: "Demo State",
          postalCode: "12345",
          country: "DemoCountry",
          emergencyName: `Emergency${i}`,
          emergencyRelationship: "Friend",
          emergencyPhone: `555-999-${i}`,
          dateOfBirth: "1995-05-05",
          gender: "Male"
        });
     }

     // Create Room Types
     const types = [
       { name: "Normal", description: "Standard room with basic amenities", pricePerPerson: 50, capacity: 4, features: ["Wifi", "TV"] },
       { name: "Semi Deluxe", description: "Standard room with better view", pricePerPerson: 80, capacity: 4, features: ["Wifi", "TV", "Balcony"] },
       { name: "Deluxe", description: "Luxury room with queen bed", pricePerPerson: 120, capacity: 4, features: ["Wifi", "TV", "Balcony", "AC"] },
       { name: "Ultra Deluxe", description: "Suite with king bed and jacuzzi", pricePerPerson: 200, capacity: 8, features: ["Wifi", "TV", "Balcony", "AC", "Jacuzzi"] }
     ];

     for (const t of types) {
       const type = await storage.createRoomType(t);
       
       // Create 8 rooms per type (4 small, 4 big? Spec says "4 rooms for SMALL capacity (max 4 persons), 4 rooms for BIG capacity (6–8 persons)")
       // But Room Type has a fixed capacity in my schema?
       // Spec says: "Each Room Type has 8 rooms total: 4 rooms for SMALL capacity (max 4 persons), 4 rooms for BIG capacity (6–8 persons)"
       // This implies capacity is per room, or there are subtypes. 
       // My schema has `capacity` on RoomType. 
       // Let's adjust: The spec says "Default room types: Normal, Semi Deluxe... Each room type contains... pricePerPerson...". 
       // AND "Each Room Type has 8 rooms total: 4 rooms for SMALL capacity... 4 rooms for BIG capacity".
       // This contradicts "RoomType contains capacity".
       // I should probably put `capacity` on `Room`, not `RoomType`. 
       // Or create two RoomTypes for each category: "Normal (Small)", "Normal (Big)".
       // Let's stick to the simpler approach: Capacity is on the RoomType for now as per my schema, BUT wait... 
       // "User selects: ... roomType, roomCapacity (4 and 8)". 
       // This suggests capacity is a selection. 
       // Okay, I'll create 8 rooms per type, and maybe I should have made capacity varying. 
       // Since I already wrote the schema with capacity on RoomType, I'll stick to it. 
       // Actually, I can just create 4 types * 2 capacities = 8 types? No, that's messy.
       // Let's just create rooms and maybe ignore the strict "4 small 4 big" per type rule if schema is rigid, 
       // OR I can update schema? 
       // "Room" table has "capacity" column in my schema?
       // Let's check `shared/schema.ts` I wrote.
       // `roomTypes` has `capacity`.
       // `rooms` has `capacity`.
       // Ah! I put `capacity` on BOTH. 
       // `rooms` table: `capacity: integer("capacity").notNull(), // 4 or 8`
       // `roomTypes` table: `capacity: integer("capacity").notNull(), // 4 or 8`
       // So I can override it on the room level. Good.
       
       for (let j = 1; j <= 8; j++) {
         const capacity = j <= 4 ? 4 : 8; 
         await storage.createRoom({
           roomNumber: `${type.name.charAt(0)}-${100 + j}`,
           roomTypeId: type.id,
           status: "AVAILABLE",
           capacity: capacity
         });
       }
     }

     res.json({ message: "Seeded" });
  });

  return httpServer;
}
