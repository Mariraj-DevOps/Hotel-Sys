import { PageWrapper } from "@/components/layout/PageWrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBookings } from "@/hooks/use-bookings";
import { useRooms } from "@/hooks/use-rooms";
import { Users, BedDouble, CalendarCheck, DollarSign } from "lucide-react";

export default function AdminDashboard() {
  const { data: bookings } = useBookings();
  const { data: rooms } = useRooms();

  const activeBookings = bookings?.filter((b: any) => b.status === "CHECKED_IN") || [];
  const confirmedBookings = bookings?.filter((b: any) => b.status === "CONFIRMED") || [];
  const totalRevenue = bookings?.reduce((acc: number, curr: any) => acc + curr.totalPrice, 0) || 0;
  
  const stats = [
    {
      title: "Active Guests",
      value: activeBookings.length,
      icon: Users,
      desc: "Currently checked in",
    },
    {
      title: "Available Rooms",
      value: rooms?.filter((r: any) => r.status === "AVAILABLE").length || 0,
      icon: BedDouble,
      desc: "Ready for booking",
    },
    {
      title: "Upcoming",
      value: confirmedBookings.length,
      icon: CalendarCheck,
      desc: "Confirmed reservations",
    },
    {
      title: "Revenue",
      value: `$${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      desc: "Total earnings",
    },
  ];

  return (
    <PageWrapper>
      <div className="container py-10 px-4 md:px-6">
        <h1 className="text-3xl font-display font-bold mb-8">Admin Dashboard</h1>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Bookings Panel */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Recent Check-Ins</CardTitle>
            </CardHeader>
            <CardContent>
              {activeBookings.length === 0 ? (
                <p className="text-muted-foreground">No active check-ins currently.</p>
              ) : (
                <div className="space-y-4">
                  {activeBookings.map((booking: any) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{booking.user.firstName} {booking.user.lastName}</p>
                        <p className="text-sm text-muted-foreground">Room {booking.room.roomNumber}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">Checkout</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(booking.checkOutDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Room Status Overview */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Room Status Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-green-500 mr-2" />
                    <span>Available</span>
                  </div>
                  <span className="font-medium">{rooms?.filter((r: any) => r.status === "AVAILABLE").length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                    <span>Occupied</span>
                  </div>
                  <span className="font-medium">{rooms?.filter((r: any) => r.status === "OCCUPIED").length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2" />
                    <span>Booked</span>
                  </div>
                  <span className="font-medium">{rooms?.filter((r: any) => r.status === "BOOKED").length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-red-500 mr-2" />
                    <span>Maintenance</span>
                  </div>
                  <span className="font-medium">{rooms?.filter((r: any) => r.status === "MAINTENANCE").length || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
}
