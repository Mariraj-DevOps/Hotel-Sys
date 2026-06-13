import { PageWrapper } from "@/components/layout/PageWrapper";
import { useRoomTypes, useCreateRoomType } from "@/hooks/use-rooms";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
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
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRoomTypeSchema } from "@shared/schema";
import { useState } from "react";

export default function AdminRoomTypes() {
    const { data: roomTypes, isLoading } = useRoomTypes();
    const createMutation = useCreateRoomType();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [editingType, setEditingType] = useState<any>(null);

    const form = useForm({
        resolver: zodResolver(insertRoomTypeSchema),
        defaultValues: {
            name: "",
            description: "",
            pricePerPerson: 0,
            capacity: 4,
            features: [],
            images: [""]
        }
    });

    const editForm = useForm({
        resolver: zodResolver(insertRoomTypeSchema.partial()),
        defaultValues: {
            name: "",
            description: "",
            pricePerPerson: 0,
            capacity: 4,
            features: [],
            images: [""]
        }
    });

    const onSubmit = async (values: any) => {
        try {
            await createMutation.mutateAsync({
                ...values,
                images: values.images.filter((img: string) => img.trim() !== "")
            });
            setOpen(false);
            form.reset();
        } catch (error) { }
    };

    const updateMutation = useMutation({
        mutationFn: async ({ id, ...updates }: any) => {
            const url = buildUrl(api.roomTypes.update.path, { id });
            const res = await fetch(url, {
                method: api.roomTypes.update.method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...updates,
                    images: updates.images?.filter((img: string) => img.trim() !== "")
                }),
            });
            if (!res.ok) throw new Error("Failed to update room type");
            return await res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.roomTypes.list.path] });
            toast({ title: "Success", description: "Room category updated" });
            setEditingType(null);
        },
        onError: (err: Error) => {
            toast({ title: "Error", description: err.message, variant: "destructive" });
        }
    });

    const onEditSubmit = async (values: any) => {
        if (!editingType) return;
        updateMutation.mutate({ id: editingType.id, ...values });
    };

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            const url = buildUrl(api.roomTypes.delete.path, { id });
            const res = await fetch(url, { method: api.roomTypes.delete.method });
            if (!res.ok) throw new Error("Failed to delete room type");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.roomTypes.list.path] });
            toast({ title: "Success", description: "Room type deleted" });
        },
        onError: (err: Error) => {
            toast({ title: "Error", description: err.message, variant: "destructive" });
        }
    });


    if (isLoading) {
        return (
            <PageWrapper>
                <div className="flex items-center justify-center h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </PageWrapper>
        );
    }

    return (
        <PageWrapper>
            <div className="container py-10 px-4 md:px-6">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-display font-bold">Room Categories</h1>

                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" /> Add Room Type
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle>Add New Room Category</DialogTitle>
                            </DialogHeader>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                                    <FormField
                                        control={form.control}
                                        name="name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Category Name</FormLabel>
                                                <FormControl><Input placeholder="e.g. Deluxe" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="description"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Description</FormLabel>
                                                <FormControl><Textarea placeholder="Describe the room..." {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="pricePerPerson"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Price/Person (₹)</FormLabel>
                                                    <FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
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
                                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                            {...field}
                                                            onChange={e => field.onChange(Number(e.target.value))}
                                                        >
                                                            <option value={4}>4 Persons</option>
                                                            <option value={8}>8 Persons</option>
                                                        </select>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <FormField
                                        control={form.control}
                                        name="images"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Image URLs (comma separated)</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="https://abc.com/1.jpg, https://abc.com/2.jpg"
                                                        value={Array.isArray(field.value) ? field.value.join(", ") : ""}
                                                        onChange={(e) => field.onChange(e.target.value.split(",").map(s => s.trim()))}
                                                    />
                                                </FormControl>
                                                <FormDescription className="text-[10px]">Enter multiple image links separated by commas.</FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <DialogFooter className="pt-4">
                                        <Button type="submit" disabled={createMutation.isPending}>
                                            {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Create Category
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </div>

                <Dialog open={!!editingType} onOpenChange={(open) => !open && setEditingType(null)}>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Edit Room Category</DialogTitle>
                        </DialogHeader>
                        <Form {...editForm}>
                            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4 pt-4">
                                <FormField
                                    control={editForm.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Category Name</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={editForm.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Description</FormLabel>
                                            <FormControl><Textarea {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={editForm.control}
                                        name="pricePerPerson"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Price/Person (₹)</FormLabel>
                                                <FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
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
                                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                        {...field}
                                                        onChange={e => field.onChange(Number(e.target.value))}
                                                    >
                                                        <option value={4}>4 Persons</option>
                                                        <option value={8}>8 Persons</option>
                                                    </select>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={editForm.control}
                                    name="images"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Image URLs (comma separated)</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="https://abc.com/1.jpg, https://abc.com/2.jpg"
                                                    value={Array.isArray(field.value) ? field.value.join(", ") : ""}
                                                    onChange={(e) => field.onChange(e.target.value.split(",").map(s => s.trim()))}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <DialogFooter className="pt-4">
                                    <Button type="submit" disabled={updateMutation.isPending}>
                                        {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Save Changes
                                    </Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>

                <div className="border rounded-lg overflow-hidden bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Base Rate</TableHead>
                                <TableHead>Max Guests</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {roomTypes?.map((type: any) => (
                                <TableRow key={type.id}>
                                    <TableCell className="font-bold">{type.name}</TableCell>
                                    <TableCell className="max-w-md truncate text-muted-foreground">{type.description}</TableCell>
                                    <TableCell className="font-medium">₹{type.pricePerPerson}</TableCell>
                                    <TableCell>{type.capacity}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => {
                                                    setEditingType(type);
                                                    editForm.reset({
                                                        name: type.name,
                                                        description: type.description,
                                                        pricePerPerson: type.pricePerPerson,
                                                        capacity: type.capacity,
                                                        features: type.features,
                                                        images: type.images || []
                                                    });
                                                }}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => {
                                                    if (confirm("Are you sure? This will delete all rooms and bookings for this category.")) {
                                                        deleteMutation.mutate(type.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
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

function FormDescription({ children, className }: any) {
    return <p className={`text-[0.8rem] text-muted-foreground ${className}`}>{children}</p>;
}
