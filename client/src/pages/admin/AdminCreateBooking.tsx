import { PageWrapper } from "@/components/layout/PageWrapper";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBookingSchema, insertUserSchema } from "@shared/schema";
import { useRooms, useRoomTypes } from "@/hooks/use-rooms";
import { useCreateBooking } from "@/hooks/use-bookings";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Loader2, UserPlus, Users } from "lucide-react";

export default function AdminCreateBooking() {
    const { data: roomTypes } = useRoomTypes();
    const { data: rooms } = useRooms();
    const { toast } = useToast();
    const [, setLocation] = useLocation();
    const createBookingMutation = useCreateBooking();

    // Fetch users for existing user selection
    const { data: usersList, isLoading: usersLoading } = useQuery({
        queryKey: ["/api/users"],
        queryFn: async () => {
            const res = await fetch("/api/users");
            if (!res.ok) throw new Error("Failed to fetch users");
            return await res.json();
        }
    });

    const [bookingType, setBookingType] = useState<"existing" | "new">("existing");

    const bookingForm = useForm({
        defaultValues: {
            userId: 0,
            roomId: 0,
            checkInDate: "",
            checkOutDate: "",
            numberOfPersons: 1,
            totalPrice: 0,
            status: "CONFIRMED"
        }
    });

    const newUserForm = useForm({
        resolver: zodResolver(insertUserSchema),
        defaultValues: {
            username: "",
            password: "",
            firstName: "",
            lastName: "",
            phoneNumber: "",
            nationality: "Indian",
            role: "USER",
            // Other fields with placeholders for admin quick registration
            streetAddress: "N/A",
            city: "N/A",
            state: "N/A",
            postalCode: "000000",
            country: "India",
            emergencyName: "N/A",
            emergencyRelationship: "N/A",
            emergencyPhone: "0000000000"
        }
    });

    const onSubmit = async (values: any) => {
        try {
            let userId = values.userId;

            if (bookingType === "new") {
                // First register the user
                const userRes = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newUserForm.getValues()),
                });

                if (!userRes.ok) {
                    const error = await userRes.json();
                    throw new Error(error.message || "Failed to register user");
                }

                const newUser = await userRes.json();
                userId = newUser.id;
            }

            if (!userId || userId === 0) {
                throw new Error("Please select or register a user");
            }

            if (!values.roomId || values.roomId === 0) {
                throw new Error("Please select a room");
            }

            // Calculate price based on room type
            const room = rooms?.find((r: any) => r.id === Number(values.roomId));
            const roomType = roomTypes?.find((t: any) => t.id === room.roomTypeId);
            const price = (roomType?.pricePerPerson || 0) * values.numberOfPersons;

            await createBookingMutation.mutateAsync({
                ...values,
                userId: userId,
                roomId: Number(values.roomId),
                totalPrice: price,
                checkInTime: "14:00",
                checkOutTime: "11:00"
            });

            toast({ title: "Success", description: "Booking created successfully" });
            setLocation("/admin/bookings");
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive"
            });
        }
    };

    return (
        <PageWrapper>
            <div className="container py-10 px-4 md:px-6 max-w-4xl mx-auto">
                <h1 className="text-3xl font-display font-bold mb-8">Admin: New Booking</h1>

                <Card>
                    <CardHeader>
                        <CardTitle>Booking Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Tabs value={bookingType} onValueChange={(v: any) => setBookingType(v)} className="mb-6">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="existing">
                                    <Users className="mr-2 h-4 w-4" /> Existing User
                                </TabsTrigger>
                                <TabsTrigger value="new">
                                    <UserPlus className="mr-2 h-4 w-4" /> Register New User
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value="existing" className="pt-4">
                                <div className="space-y-4">
                                    <label className="text-sm font-medium">Select Registered User</label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        onChange={(e) => bookingForm.setValue("userId", Number(e.target.value))}
                                    >
                                        <option value={0}>-- Select User --</option>
                                        {usersList?.map((u: any) => (
                                            <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.username})</option>
                                        ))}
                                    </select>
                                </div>
                            </TabsContent>
                            <TabsContent value="new" className="pt-4">
                                <Form {...newUserForm}>
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={newUserForm.control}
                                            name="firstName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>First Name</FormLabel>
                                                    <FormControl><Input {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={newUserForm.control}
                                            name="lastName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Last Name</FormLabel>
                                                    <FormControl><Input {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={newUserForm.control}
                                            name="phoneNumber"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Phone</FormLabel>
                                                    <FormControl><Input {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={newUserForm.control}
                                            name="username"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Email (Username)</FormLabel>
                                                    <FormControl><Input {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={newUserForm.control}
                                            name="password"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Initial Password</FormLabel>
                                                    <FormControl><Input type="password" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={newUserForm.control}
                                            name="nationality"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Nationality</FormLabel>
                                                    <FormControl><Input {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-4 italic">
                                        Note: Other required fields (Address, Emergency Contact) will be set to N/A for quick admin booking.
                                    </p>
                                </Form>
                            </TabsContent>
                        </Tabs>

                        <hr className="my-8" />

                        <Form {...bookingForm}>
                            <form onSubmit={bookingForm.handleSubmit(onSubmit)} className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <FormField
                                        control={bookingForm.control}
                                        name="roomId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Select Room</FormLabel>
                                                <FormControl>
                                                    <select
                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                        {...field}
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                    >
                                                        <option value={0}>-- Select Available Room --</option>
                                                        {rooms?.filter((r: any) => r.status === "AVAILABLE").map((r: any) => (
                                                            <option key={r.id} value={r.id}>Room {r.roomNumber} - {r.type.name} ({r.capacity} Guests)</option>
                                                        ))}
                                                    </select>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={bookingForm.control}
                                        name="numberOfPersons"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Number of Persons</FormLabel>
                                                <FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={bookingForm.control}
                                        name="checkInDate"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Check-In Date</FormLabel>
                                                <FormControl><Input type="date" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={bookingForm.control}
                                        name="checkOutDate"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Check-Out Date</FormLabel>
                                                <FormControl><Input type="date" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 text-lg"
                                    disabled={createBookingMutation.isPending}
                                >
                                    {createBookingMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Create Booking
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </PageWrapper>
    );
}
