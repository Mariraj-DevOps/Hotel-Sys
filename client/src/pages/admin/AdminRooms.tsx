import { PageWrapper } from "@/components/layout/PageWrapper";
import { useRooms, useRoomTypes, useCreateRoom } from "@/hooks/use-rooms";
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
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus } from "lucide-react";
import {
    Dialog,
    DialogContent,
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRoomSchema } from "@shared/schema";
import { useState } from "react";

export default function AdminRooms() {
    const { data: rooms, isLoading: roomsLoading } = useRooms();
    const { data: roomTypes } = useRoomTypes();
    const createRoomMutation = useCreateRoom();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);

    const form = useForm({
        resolver: zodResolver(insertRoomSchema),
        defaultValues: {
            roomNumber: "",
            roomTypeId: 0,
            status: "AVAILABLE",
            capacity: 4
        }
    });

    const onSubmit = async (values: any) => {
        try {
            await createRoomMutation.mutateAsync(values);
            setOpen(false);
            form.reset();
        } catch (error) {
            // Error handled in hook
        }
    };

    const updateRoomMutation = useMutation({
        mutationFn: async ({ id, ...updates }: { id: number } & Partial<any>) => {
            const url = buildUrl(api.rooms.update.path, { id });
            const res = await fetch(url, {
                method: api.rooms.update.method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates),
            });
            if (!res.ok) throw new Error("Failed to update room");
            return await res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.rooms.list.path] });
            toast({ title: "Success", description: "Room updated successfully" });
        },
        onError: (err: Error) => {
            toast({ title: "Error", description: err.message, variant: "destructive" });
        },
    });

    const [editingRoom, setEditingRoom] = useState<any>(null);
    const editForm = useForm({
        resolver: zodResolver(insertRoomSchema),
    });

    const onEditSubmit = async (values: any) => {
        try {
            await updateRoomMutation.mutateAsync({ id: editingRoom.id, ...values });
            setEditingRoom(null);
            editForm.reset();
        } catch (error) { }
    };

    if (roomsLoading) {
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
            case "AVAILABLE": return "bg-green-100 text-green-800";
            case "OCCUPIED": return "bg-blue-100 text-blue-800";
            case "BOOKED": return "bg-yellow-100 text-yellow-800";
            case "MAINTENANCE": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <PageWrapper>
            <div className="container py-10 px-4 md:px-6">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-display font-bold">Manage Rooms</h1>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" /> Add Room
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Add New Room</DialogTitle>
                            </DialogHeader>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                                    <FormField
                                        control={form.control}
                                        name="roomNumber"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Room Number</FormLabel>
                                                <FormControl><Input placeholder="e.g. 101" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="roomTypeId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Room Category</FormLabel>
                                                <FormControl>
                                                    <select
                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                        {...field}
                                                        onChange={e => field.onChange(Number(e.target.value))}
                                                    >
                                                        <option value={0} disabled>Select a category</option>
                                                        {roomTypes?.map((t: any) => (
                                                            <option key={t.id} value={t.id}>{t.name}</option>
                                                        ))}
                                                    </select>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="capacity"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Capacity</FormLabel>
                                                <FormControl>
                                                    <select
                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                        {...field}
                                                        onChange={e => field.onChange(Number(e.target.value))}
                                                    >
                                                        <option value={4}>Small (4 Persons)</option>
                                                        <option value={8}>Big (8 Persons)</option>
                                                    </select>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <DialogFooter className="pt-4">
                                        <Button type="submit" disabled={createRoomMutation.isPending}>
                                            {createRoomMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Add Room
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </div>

                <Dialog open={!!editingRoom} onOpenChange={(open) => !open && setEditingRoom(null)}>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Edit Room {editingRoom?.roomNumber}</DialogTitle>
                        </DialogHeader>
                        {editingRoom && <Form {...editForm}>
                            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4 pt-4">
                                <FormField
                                    control={editForm.control}
                                    name="roomNumber"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Room Number</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={editForm.control}
                                    name="roomTypeId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Room Category</FormLabel>
                                            <FormControl>
                                                <select
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                    {...field}
                                                    onChange={e => field.onChange(Number(e.target.value))}
                                                >
                                                    {roomTypes?.map((t: any) => (
                                                        <option key={t.id} value={t.id}>{t.name}</option>
                                                    ))}
                                                </select>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={editForm.control}
                                    name="capacity"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Capacity</FormLabel>
                                            <FormControl>
                                                <select
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                    {...field}
                                                    onChange={e => field.onChange(Number(e.target.value))}
                                                >
                                                    <option value={4}>Small (4 Persons)</option>
                                                    <option value={8}>Big (8 Persons)</option>
                                                </select>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <DialogFooter className="pt-4">
                                    <Button type="submit" disabled={updateRoomMutation.isPending}>
                                        {updateRoomMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Save Changes
                                    </Button>
                                </DialogFooter>
                            </form>
                        </Form>}
                    </DialogContent>
                </Dialog>

                <div className="border rounded-lg overflow-hidden bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Room Number</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Capacity</TableHead>
                                <TableHead>Current Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rooms?.map((room: any) => (
                                <TableRow key={room.id}>
                                    <TableCell className="font-medium">{room.roomNumber}</TableCell>
                                    <TableCell>{room.type?.name}</TableCell>
                                    <TableCell>{room.capacity}</TableCell>
                                    <TableCell>
                                        <Badge className={getStatusColor(room.status)}>
                                            {room.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    setEditingRoom(room);
                                                    editForm.reset({
                                                        roomNumber: room.roomNumber,
                                                        roomTypeId: room.roomTypeId,
                                                        status: room.status,
                                                        capacity: room.capacity
                                                    });
                                                }}
                                            >
                                                Edit
                                            </Button>
                                            <Select
                                                defaultValue={room.status}
                                                onValueChange={(value) => updateRoomMutation.mutate({ id: room.id, status: value })}
                                            >
                                                <SelectTrigger className="w-[130px]">
                                                    <SelectValue placeholder="Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="AVAILABLE">Available</SelectItem>
                                                    <SelectItem value="OCCUPIED">Occupied</SelectItem>
                                                    <SelectItem value="BOOKED">Booked</SelectItem>
                                                    <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                                                </SelectContent>
                                            </Select>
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
