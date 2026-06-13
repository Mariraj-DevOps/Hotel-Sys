import { PageWrapper } from "@/components/layout/PageWrapper";
import { useBookings } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Loader2, Calendar, Users, Home, Ticket, Printer, Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function MyBookings() {
  const { user } = useAuth();
  const { data: bookings, isLoading } = useBookings(user?.id);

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
        <h1 className="text-3xl font-display font-bold mb-8">My Stays</h1>

        {bookings?.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-2xl">
            <h3 className="text-xl font-semibold mb-2">No bookings yet</h3>
            <p className="text-muted-foreground mb-6">You haven't made any reservations yet.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings?.map((booking: any) => (
              <Card key={booking.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row">
                  {/* Image Section - Left */}
                  <div className="w-full md:w-48 h-32 md:h-auto relative">
                    <img
                      src={booking.room?.type?.imageUrl || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop"}
                      alt="Room"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content Section */}
                  <div className="flex-1 p-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                      <div>
                        <h3 className="text-xl font-bold font-display">{booking.room?.type?.name || "Deluxe Room"}</h3>
                        <p className="text-sm text-muted-foreground">Room {booking.room?.roomNumber}</p>
                      </div>
                      <Badge className={`mt-2 md:mt-0 ${getStatusColor(booking.status)}`}>
                        {booking.status.replace("_", " ")}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <Calendar className="h-4 w-4 mr-2 text-primary" />
                        <span>
                          {format(new Date(booking.checkInDate), "MMM dd")} - {format(new Date(booking.checkOutDate), "MMM dd, yyyy")}
                        </span>
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <Users className="h-4 w-4 mr-2 text-primary" />
                        <span>{booking.numberOfPersons} Guests</span>
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <Home className="h-4 w-4 mr-2 text-primary" />
                        <span>₹{booking.totalPrice} Total</span>
                      </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Ticket className="h-4 w-4 mr-2" /> View Ticket
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none bg-transparent shadow-none">
                          <div className="bg-white rounded-xl shadow-2xl relative overflow-hidden text-slate-800">
                            {/* Ticket Header */}
                            <div className="bg-primary p-6 text-white flex justify-between items-center">
                              <div>
                                <h2 className="text-2xl font-display font-bold">STAY CONFIRMATION</h2>
                                <p className="text-primary-foreground/80 text-xs uppercase tracking-widest mt-1">Booking ID: #{booking.id.toString().padStart(6, '0')}</p>
                              </div>
                              <div className="h-12 w-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                                <Home className="h-8 w-8" />
                              </div>
                            </div>

                            {/* Ticket Body */}
                            <div className="p-8 space-y-6 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]">
                              <div className="flex justify-between border-b pb-4 border-dashed border-slate-300">
                                <div>
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Guest Name</p>
                                  <p className="font-bold text-lg">{user?.firstName} {user?.lastName}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Room Status</p>
                                  <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-8">
                                <div>
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Check-In</p>
                                  <p className="font-bold text-slate-700">{format(new Date(booking.checkInDate), "EEE, MMM dd, yyyy")}</p>
                                  <p className="text-xs text-slate-500">From 02:00 PM</p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Check-Out</p>
                                  <p className="font-bold text-slate-700">{format(new Date(booking.checkOutDate), "EEE, MMM dd, yyyy")}</p>
                                  <p className="text-xs text-slate-500">By 11:00 AM</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-4 py-4 border-y border-dashed border-slate-300">
                                <div>
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Room</p>
                                  <p className="font-bold text-slate-700">{booking.room?.roomNumber}</p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Capacity</p>
                                  <p className="font-bold text-slate-700">{booking.room?.capacity} Persons</p>
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Guests</p>
                                  <p className="font-bold text-slate-700">{booking.numberOfPersons}</p>
                                </div>
                              </div>

                              <div className="flex justify-between items-end pt-2">
                                <div>
                                  <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">Room Category</p>
                                  <p className="font-bold text-slate-700">{booking.room?.type?.name || "Deluxe"}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-medium text-slate-500">Total Paid</p>
                                  <p className="text-3xl font-display font-bold text-primary">₹{booking.totalPrice.toLocaleString()}</p>
                                </div>
                              </div>
                            </div>

                            {/* Ticket Footer / Perforation */}
                            <div className="bg-slate-50 p-6 flex justify-between items-center relative">
                              {/* Perforation holes */}
                              <div className="absolute -top-3 -left-3 h-6 w-6 bg-[#00000040] shadow-inner rounded-full" />
                              <div className="absolute -top-3 -right-3 h-6 w-6 bg-[#00000040] shadow-inner rounded-full" />

                              <div className="flex gap-4">
                                <Button variant="ghost" size="sm" className="h-8 text-[10px] text-slate-400 uppercase font-bold tracking-widest hover:bg-white">
                                  <Download className="h-3 w-3 mr-1" /> Save
                                </Button>
                                <Button variant="ghost" size="sm" className="h-8 text-[10px] text-slate-400 uppercase font-bold tracking-widest hover:bg-white" onClick={() => window.print()}>
                                  <Printer className="h-3 w-3 mr-1" /> Print
                                </Button>
                              </div>
                              <div className="text-slate-300 font-mono text-xs tracking-widest">HOTEL-#{booking.id}</div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
