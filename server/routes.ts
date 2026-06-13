
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, hashPassword } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";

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
    const type = await storage.createRoomType({
      ...input,
      features: input.features || null,
      images: input.images || null
    });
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
      status: req.query.status as string | undefined,
      capacity: req.query.capacity ? Number(req.query.capacity) : undefined
    };
    const rooms = await storage.getRooms(filters);
    res.json(rooms);
  });

  app.post(api.rooms.create.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    const input = api.rooms.create.input.parse(req.body);
    const room = await storage.createRoom({
      ...input,
      status: input.status || "AVAILABLE"
    });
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

  // -- Admin User Management --
  app.get(api.admin.users.list.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    const users = await storage.getUsers();
    res.json(users);
  });

  app.patch(api.admin.users.update.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    const id = Number(req.params.id);
    const input = api.admin.users.update.input!.parse(req.body);
    const user = await storage.updateUser(id, input);
    res.json(user);
  });

  app.delete(api.admin.users.delete.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");
    await storage.deleteUser(Number(req.params.id));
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

      // Admin can specify userId to book for someone else
      let targetUserId = (req.user as any).id;
      if ((req.user as any).role === "ADMIN" && (req.body as any).userId) {
        targetUserId = Number((req.body as any).userId);
      }

      const booking = await storage.createBooking({ ...input, userId: targetUserId });

      // Update room status
      await storage.updateRoom(input.roomId, { status: "BOOKED" });

      res.status(201).json(booking);
    } catch (e) {
      if (e instanceof z.ZodError) {
        console.error("Booking validation error:", e.errors);
        res.status(400).json(e);
      } else {
        console.error("Booking creation error:", e);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.bookings.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== "ADMIN") return res.status(401).send("Unauthorized");

    const { status, roomId } = req.body;
    const bookingId = Number(req.params.id);

    // Get current booking to find old room
    const currentBooking = (await storage.getBookings()).find(b => b.id === bookingId);
    if (!currentBooking) return res.status(404).json({ message: "Booking not found" });

    // Handle Room Shift
    if (roomId && roomId !== currentBooking.roomId) {
      // Free old room
      await storage.updateRoom(currentBooking.roomId, { status: "AVAILABLE" });
      // Occupy/Book new room based on status
      const newRoomStatus = (status === "CHECKED_IN" || currentBooking.status === "CHECKED_IN") ? "OCCUPIED" : "BOOKED";
      await storage.updateRoom(roomId, { status: newRoomStatus });
    } else if (status === "CHECKED_OUT" || status === "CANCELLED") {
      // Free the room
      await storage.updateRoom(currentBooking.roomId, { status: "AVAILABLE" });
    } else if (status === "CHECKED_IN" && currentBooking.status !== "CHECKED_IN") {
      // Mark as occupied
      await storage.updateRoom(currentBooking.roomId, { status: "OCCUPIED" });
    }

    const booking = await storage.updateBookingStatus(bookingId, status, roomId);
    res.json(booking);
  });

  // Seed Data Endpoint (Hidden)
  app.post("/api/seed", async (req, res) => {
    try {
      if (process.env.NODE_ENV === "production") return res.sendStatus(404);

      console.log("Starting seed process...");

      // Create Admin if not exists
      const existingAdmin = await storage.getUserByUsername("admin@hotel.com");
      if (!existingAdmin) {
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
        console.log("Admin created.");
      } else {
        console.log("Admin already exists.");
      }

      // Create 5 Demo Users
      for (let i = 1; i <= 5; i++) {
        const username = `user${i}@test.com`;
        const existingUser = await storage.getUserByUsername(username);
        if (!existingUser) {
          const userPass = await hashPassword("user123");
          await storage.createUser({
            username: username,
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
          console.log(`User ${username} created.`);
        } else {
          console.log(`User ${username} already exists.`);
        }
      }

      // Create Room Types
      const demoTypes = [
        {
          name: "Normal",
          description: "Cozy room for standard comfort",
          pricePerPerson: 50,
          capacity: 4,
          features: ["Wifi", "TV"],
          images: [
            "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=2070&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1590490359683-658d3d23f972?q=80&w=2070&auto=format&fit=crop"
          ]
        },
        {
          name: "Semi Deluxe",
          description: "Standard room with better view and balcony",
          pricePerPerson: 80,
          capacity: 4,
          features: ["Wifi", "TV", "Balcony"],
          images: [
            "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=2070&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=2070&auto=format&fit=crop"
          ]
        },
        {
          name: "Deluxe",
          description: "Luxury room with queen bed and elegant decor",
          pricePerPerson: 120,
          capacity: 4,
          features: ["Wifi", "TV", "Balcony", "AC"],
          images: [
            "https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=2070&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?q=80&w=2070&auto=format&fit=crop"
          ]
        },
        {
          name: "Ultra Deluxe",
          description: "Exclusive suite with king bed, jacuzzi and premium service",
          pricePerPerson: 200,
          capacity: 8,
          features: ["Wifi", "TV", "Balcony", "AC", "Jacuzzi"],
          images: [
            "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=2070&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1578683010236-d716f9759678?q=80&w=2070&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop"
          ]
        }
      ];

      const currentTypes = await storage.getRoomTypes();

      for (const t of demoTypes) {
        let type = currentTypes.find(ct => ct.name === t.name);
        if (!type) {
          type = await storage.createRoomType(t);
          console.log(`Room Type ${t.name} created.`);
        } else {
          console.log(`Room Type ${t.name} already exists.`);
        }

        // Create 8 rooms per type
        const currentRooms = await storage.getRooms({ roomTypeId: type.id });
        for (let j = 1; j <= 8; j++) {
          const roomNumber = `${type.name.charAt(0)}-${100 + j}`;
          const existingRoom = currentRooms.find(r => r.roomNumber === roomNumber);

          if (!existingRoom) {
            const capacity = j <= 4 ? 4 : 8;
            await storage.createRoom({
              roomNumber: roomNumber,
              roomTypeId: type.id,
              status: "AVAILABLE",
              capacity: capacity
            });
            console.log(`Room ${roomNumber} created.`);
          } else {
            console.log(`Room ${roomNumber} already exists.`);
          }
        }
      }

      console.log("Seed process completed.");
      res.json({ message: "Seeded" });
    } catch (error: any) {
      console.error("Seed error:", error);
      res.status(500).json({ message: error.message || "Internal Server Error" });
    }
  });

  return httpServer;
}
