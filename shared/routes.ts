
import { z } from "zod";
import { insertUserSchema, insertRoomTypeSchema, insertRoomSchema, insertBookingSchema, users, roomTypes, rooms, bookings } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: insertUserSchema.extend({ confirmPassword: z.string() }).refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
      }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        username: z.string().email(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    }
  },
  roomTypes: {
    list: {
      method: 'GET' as const,
      path: '/api/room-types' as const,
      responses: {
        200: z.array(z.custom<typeof roomTypes.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/room-types/:id' as const,
      responses: {
        200: z.custom<typeof roomTypes.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/room-types' as const,
      input: insertRoomTypeSchema,
      responses: {
        201: z.custom<typeof roomTypes.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/room-types/:id' as const,
      input: insertRoomTypeSchema.partial(),
      responses: {
        200: z.custom<typeof roomTypes.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/room-types/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  rooms: {
    list: {
      method: 'GET' as const,
      path: '/api/rooms' as const,
      input: z.object({
        roomTypeId: z.coerce.number().optional(),
        status: z.enum(["AVAILABLE", "BOOKED", "OCCUPIED", "MAINTENANCE"]).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof rooms.$inferSelect & { type: typeof roomTypes.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/rooms' as const,
      input: insertRoomSchema,
      responses: {
        201: z.custom<typeof rooms.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/rooms/:id' as const,
      input: insertRoomSchema.partial(),
      responses: {
        200: z.custom<typeof rooms.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/rooms/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  bookings: {
    list: {
      method: 'GET' as const,
      path: '/api/bookings' as const, // Admin sees all, User sees theirs
      input: z.object({
        status: z.enum(["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"]).optional(),
        userId: z.coerce.number().optional(), // Admin filter
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof bookings.$inferSelect & { room: typeof rooms.$inferSelect, user: typeof users.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bookings' as const,
      input: insertBookingSchema,
      responses: {
        201: z.custom<typeof bookings.$inferSelect>(),
        400: errorSchemas.validation, // Overbooking or validation error
      },
    },
    updateStatus: {
      method: 'PUT' as const,
      path: '/api/bookings/:id/status' as const,
      input: z.object({
        status: z.enum(["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"]),
        roomId: z.number().optional(),
      }),
      responses: {
        200: z.custom<typeof bookings.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  admin: {
    users: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/users' as const,
        responses: {
          200: z.array(z.custom<typeof users.$inferSelect>()),
          401: errorSchemas.unauthorized,
        },
      },
      update: {
        method: 'PATCH' as const,
        path: '/api/admin/users/:id' as const,
        input: insertUserSchema.partial(),
        responses: {
          200: z.custom<typeof users.$inferSelect>(),
          404: errorSchemas.notFound,
        },
      },
      delete: {
        method: 'DELETE' as const,
        path: '/api/admin/users/:id' as const,
        responses: {
          204: z.void(),
          404: errorSchemas.notFound,
        },
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
