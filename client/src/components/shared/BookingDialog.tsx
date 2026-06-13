import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { RoomType } from "@shared/schema";
import { useCreateBooking } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

const bookingFormSchema = z.object({
    checkInDate: z.date({
        required_error: "Check-in date is required",
    }),
    checkOutDate: z.date({
        required_error: "Check-out date is required",
    }),
    numberOfPersons: z.coerce.number().min(1, "Minimum 1 guest"),
    capacity: z.coerce.number().default(4),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

interface BookingDialogProps {
    roomType: RoomType;
    children: React.ReactNode;
}

export function BookingDialog({ roomType, children }: BookingDialogProps) {
    const { user } = useAuth();
    const [, setLocation] = useLocation();
    const createBookingMutation = useCreateBooking();
    const [open, setOpen] = useState(false);

    const form = useForm<BookingFormValues>({
        resolver: zodResolver(bookingFormSchema),
        defaultValues: {
            numberOfPersons: 1,
        },
    });

    const onSubmit = async (values: BookingFormValues) => {
        if (!user) {
            setOpen(false);
            setLocation("/auth");
            return;
        }

        // Since we don't have a specific room ID here, we'll let the backend or a separate step find one.
        // For now, we'll try to find any available room of this type on the backend if the schema supports it.
        // However, the current insertBookingSchema requires a roomId.
        // We need to fetch rooms for this type first.

        try {
            const roomsRes = await fetch(`/api/rooms?roomTypeId=${roomType.id}&capacity=${values.capacity}&status=AVAILABLE`);
            if (!roomsRes.ok) throw new Error("Could not find available rooms");
            const rooms = await roomsRes.json();

            if (rooms.length === 0) {
                throw new Error("No rooms of this type and capacity are available for the selected dates");
            }

            const room = rooms[0]; // Just take the first available one
            const diffTime = Math.abs(values.checkOutDate.getTime() - values.checkInDate.getTime());
            const totalNights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
            const totalPrice = roomType.pricePerPerson * values.numberOfPersons * totalNights;

            await createBookingMutation.mutateAsync({
                userId: user.id,
                roomId: room.id,
                checkInDate: format(values.checkInDate, "yyyy-MM-dd"),
                checkOutDate: format(values.checkOutDate, "yyyy-MM-dd"),
                checkInTime: "14:00",
                checkOutTime: "11:00",
                numberOfPersons: values.numberOfPersons,
                totalPrice: totalPrice,
                status: "CONFIRMED"
            } as any);

            setOpen(false);
            setLocation("/my-bookings");
        } catch (error: any) {
            console.error("Booking error:", error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Book {roomType.name}</DialogTitle>
                    <DialogDescription>
                        Enter your stay details to confirm your reservation.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="checkInDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Check-in</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "w-full pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) => date < new Date()}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="checkOutDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Check-out</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "w-full pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) => date <= (form.getValues("checkInDate") || new Date())}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="capacity"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Room Capacity</FormLabel>
                                    <FormControl>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            {...field}
                                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                                        >
                                            <option value={4}>Small (Max 4 Persons)</option>
                                            <option value={8}>Big (Up to 8 Persons)</option>
                                        </select>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="numberOfPersons"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Number of Guests</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            {...field}
                                            max={form.getValues("capacity")}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {form.watch("checkInDate") && form.watch("checkOutDate") && (
                            <div className="bg-muted/30 p-4 rounded-lg space-y-2 text-sm border">
                                <div className="flex justify-between">
                                    <span>Rate per person</span>
                                    <span>₹{roomType.pricePerPerson}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Guests</span>
                                    <span>x {form.watch("numberOfPersons")}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Nights</span>
                                    <span>x {Math.max(1, Math.ceil(Math.abs((form.watch("checkOutDate")?.getTime() || 0) - (form.watch("checkInDate")?.getTime() || 0)) / (1000 * 60 * 60 * 24)))}</span>
                                </div>
                                <div className="pt-2 border-t flex justify-between font-bold text-primary">
                                    <span>Total Price</span>
                                    <span>₹{(roomType.pricePerPerson * (form.watch("numberOfPersons") || 1) * Math.max(1, Math.ceil(Math.abs((form.watch("checkOutDate")?.getTime() || 0) - (form.watch("checkInDate")?.getTime() || 0)) / (1000 * 60 * 60 * 24)))).toLocaleString()}</span>
                                </div>
                            </div>
                        )}

                        <DialogFooter className="pt-4">
                            <Button
                                type="submit"
                                className="w-full"
                                disabled={createBookingMutation.isPending}
                            >
                                {createBookingMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Confirm Booking
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog >
    );
}
