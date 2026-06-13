
import { storage } from "./storage";
import { hashPassword } from "./auth";

async function seed() {
    console.log("Starting database seed...");
    try {
        // Create Admin
        const adminUsername = "admin@test.com";
        const existingAdmin = await storage.getUserByUsername(adminUsername);
        if (!existingAdmin) {
            const adminPass = await hashPassword("admin123");
            await storage.createUser({
                username: adminUsername,
                password: adminPass,
                role: "ADMIN",
                firstName: "Admin",
                lastName: "User",
                nationality: "Indian",
                phoneNumber: "1234567890",
                streetAddress: "123 Hotel St",
                city: "Mumbai",
                state: "Maharashtra",
                postalCode: "400001",
                country: "India",
                emergencyName: "Admin Support",
                emergencyRelationship: "Self",
                emergencyPhone: "911",
                dateOfBirth: "1990-01-01",
                gender: "Other"
            });
            console.log("Admin created.");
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
                }
            }
        }

        console.log("Database seeded successfully!");
    } catch (err) {
        console.error("Seed failed:", err);
    } finally {
        process.exit(0);
    }
}

seed();
