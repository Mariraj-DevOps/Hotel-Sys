import { PageWrapper } from "@/components/layout/PageWrapper";
import { useBookings, useUpdateBookingStatus } from "@/hooks/use-bookings";
import { useRooms } from "@/hooks/use-rooms";
import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

export default function AdminBookings() {
    const { data: bookings, isLoading } = useBookings();
    const { data: rooms } = useRooms();
    const updateStatusMutation = useUpdateBookingStatus();
    const [shiftingBookingId, setShiftingBookingId] = useState<number | null>(null);

    if (isLoading) {
        return (
            <PageWrapper>
                <div className="flex items-center justify-center h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </PageWrapper>
        );
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "CONFIRMED": return "bg-green-100 text-green-800";
            case "CHECKED_IN": return "bg-blue-100 text-blue-800";
            case "CHECKED_OUT": return "bg-gray-100 text-gray-800";
            case "CANCELLED": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <PageWrapper>
            <div className="container py-10 px-4 md:px-6">
                <h1 className="text-3xl font-display font-bold mb-8">Manage Bookings</h1>

                <div className="border rounded-lg overflow-hidden bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Guest</TableHead>
                                <TableHead>Room</TableHead>
                                <TableHead>Dates</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {bookings?.map((booking: any) => (
                                <TableRow key={booking.id}>
                                    <TableCell>
                                        <div className="font-medium">{booking.user?.firstName} {booking.user?.lastName}</div>
                                        <div className="text-xs text-muted-foreground">{booking.user?.username}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">Room {booking.room?.roomNumber}</div>
                                        <div className="text-xs text-muted-foreground">{booking.room?.type?.name}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">
                                            {format(new Date(booking.checkInDate), "MMM dd")} - {format(new Date(booking.checkOutDate), "MMM dd, yyyy")}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium">₹{booking.totalPrice}</TableCell>
                                    <TableCell>
                                        <Badge className={getStatusColor(booking.status)}>
                                            {booking.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex flex-col gap-2 items-end">
                                            <Select
                                                defaultValue={booking.status}
                                                onValueChange={(value) => updateStatusMutation.mutate({ id: booking.id, status: value })}
                                            >
                                                <SelectTrigger className="w-[140px]">
                                                    <SelectValue placeholder="Update Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                                                    <SelectItem value="CHECKED_IN">Checked In</SelectItem>
                                                    <SelectItem value="CHECKED_OUT">Checked Out</SelectItem>
                                                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                                                </SelectContent>
                                            </Select>

                                            {booking.status !== "CHECKED_OUT" && booking.status !== "CANCELLED" && (
                                                <Select
                                                    onValueChange={(value) => updateStatusMutation.mutate({ id: booking.id, status: booking.status, roomId: Number(value) })}
                                                >
                                                    <SelectTrigger className="w-[140px] text-xs h-8">
                                                        <SelectValue placeholder="Shift Room" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {rooms?.filter((r: any) => r.status === "AVAILABLE" && r.roomTypeId === booking.room?.roomTypeId).map((r: any) => (
                                                            <SelectItem key={r.id} value={r.id.toString()}>Room {r.roomNumber}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </PageWrapper>
    );
}
