import { PageWrapper } from "@/components/layout/PageWrapper";
import { useRoomTypes } from "@/hooks/use-rooms";
import { RoomCard } from "@/components/shared/RoomCard";
import { RoomType } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { ArrowRight, Star, ShieldCheck, Clock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import AdminCreateBooking from "./admin/AdminCreateBooking";

export default function Home() {
  const { data: roomTypes, isLoading } = useRoomTypes();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // If Admin is logged in, show the Admin Booking interface directly or redirect
  if (user?.role === "ADMIN") {
    return <AdminCreateBooking />;
  }

  return (
    <PageWrapper>
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2070&auto=format&fit=crop"
            alt="Luxury Hotel"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>

        <div className="relative z-10 text-center text-white max-w-4xl px-4 animate-in fade-in zoom-in duration-700">
          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Sanctuary of Serenity
          </h1>
          <p className="text-xl md:text-2xl font-light mb-8 text-white/90">
            Experience world-class hospitality in the heart of the city.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/book">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8 h-14">
                Book Your Stay
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-secondary/30">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                <Star className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">5-Star Experience</h3>
              <p className="text-muted-foreground">Award-winning service designed to exceed your every expectation.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-secondary/30">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Safe & Secure</h3>
              <p className="text-muted-foreground">Your safety and privacy are our utmost priorities during your stay.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-secondary/30">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">24/7 Concierge</h3>
              <p className="text-muted-foreground">Our dedicated team is available around the clock to assist you.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Rooms Showcase */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Our Accommodations</h2>
              <p className="text-muted-foreground max-w-2xl">
                Choose from our range of meticulously designed rooms and suites.
              </p>
            </div>
            <Link href="/book">
              <Button variant="ghost" className="hidden md:flex">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              [1, 2, 3].map((n) => (
                <div key={n} className="h-[400px] bg-gray-100 rounded-2xl animate-pulse" />
              ))
            ) : (
              roomTypes?.slice(0, 3).map((type: RoomType) => (
                <RoomCard key={type.id} roomType={type} />
              ))
            )}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
