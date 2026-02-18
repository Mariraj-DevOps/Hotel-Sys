import { PageWrapper } from "@/components/layout/PageWrapper";
import { useBookings } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Loader2, Calendar, Users, Home } from "lucide-react";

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
                        <span>${booking.totalPrice} Total</span>
                      </div>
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
