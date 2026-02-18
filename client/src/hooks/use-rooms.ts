import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertRoomType, type InsertRoom } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// === ROOM TYPES ===

export function useRoomTypes() {
  return useQuery({
    queryKey: [api.roomTypes.list.path],
    queryFn: async () => {
      const res = await fetch(api.roomTypes.list.path);
      if (!res.ok) throw new Error("Failed to fetch room types");
      return await res.json();
    },
  });
}

export function useCreateRoomType() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertRoomType) => {
      const res = await fetch(api.roomTypes.create.path, {
        method: api.roomTypes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create room type");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.roomTypes.list.path] });
      toast({ title: "Success", description: "Room type created successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

// === ROOMS ===

export function useRooms(filters?: { roomTypeId?: number; status?: string }) {
  const queryString = filters ? `?${new URLSearchParams(filters as any).toString()}` : "";
  return useQuery({
    queryKey: [api.rooms.list.path, filters],
    queryFn: async () => {
      const res = await fetch(api.rooms.list.path + queryString);
      if (!res.ok) throw new Error("Failed to fetch rooms");
      return await res.json();
    },
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: InsertRoom) => {
      const res = await fetch(api.rooms.create.path, {
        method: api.rooms.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create room");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rooms.list.path] });
      toast({ title: "Success", description: "Room created successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}
