import { RoomType } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Wifi, Wind, Coffee, ArrowRight, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { BookingDialog } from "./BookingDialog";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface RoomCardProps {
  roomType: RoomType;
  action?: React.ReactNode;
}

export function RoomCard({ roomType, action }: RoomCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = roomType.images && roomType.images.length > 0
    ? roomType.images
    : ["https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop"];

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const getFeatureIcon = (feature: string) => {
    const lower = feature.toLowerCase();
    if (lower.includes("wifi")) return <Wifi className="h-3 w-3 mr-1" />;
    if (lower.includes("ac") || lower.includes("air")) return <Wind className="h-3 w-3 mr-1" />;
    if (lower.includes("breakfast")) return <Coffee className="h-3 w-3 mr-1" />;
    return null;
  };

  return (
    <Card className="luxury-card overflow-hidden group h-full flex flex-col">
      <div className="relative aspect-[16/9] overflow-hidden group/img">
        <img
          src={images[currentImageIndex]}
          alt={roomType.name}
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />

        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {images.map((_, i) => (
                <div
                  key={i}
                  className={`h-1 w-3 rounded-full transition-all ${i === currentImageIndex ? "bg-white w-5" : "bg-white/50"}`}
                />
              ))}
            </div>
          </>
        )}

        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
          ₹{roomType.pricePerPerson} <span className="text-muted-foreground font-normal">/ person</span>
        </div>
      </div>

      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <h3 className="font-display text-xl font-bold">{roomType.name}</h3>
        </div>
        <div className="flex items-center text-xs text-muted-foreground">
          <Users className="h-3 w-3 mr-1" />
          <span>Max {roomType.capacity} Guests</span>
        </div>
      </CardHeader>

      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {roomType.description}
        </p>

        <div className="flex flex-wrap gap-2 mt-2">
          {roomType.features?.slice(0, 3).map((feature, i) => (
            <Badge key={i} variant="secondary" className="text-[10px] px-2 py-0 h-5 font-normal">
              {getFeatureIcon(feature)}
              {feature}
            </Badge>
          ))}
          {roomType.features && roomType.features.length > 3 && (
            <Badge variant="outline" className="text-[10px] px-2 py-0 h-5 font-normal">
              +{roomType.features.length - 3} more
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-2 border-t bg-muted/10 gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="flex-1">
              <Info className="mr-2 h-4 w-4" /> Details
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">{roomType.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-2">
                {images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${roomType.name} view ${i + 1}`}
                    className={`rounded-lg object-cover w-full aspect-video ${i === 0 ? "col-span-2 h-64" : "h-32"}`}
                  />
                ))}
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-lg">About this category</h4>
                <p className="text-muted-foreground leading-relaxed">
                  {roomType.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-dashed">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Pricing</p>
                  <p className="text-xl font-bold text-primary">₹{roomType.pricePerPerson} <span className="text-sm font-normal text-muted-foreground">/ person</span></p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Capacity</p>
                  <p className="text-xl font-bold">{roomType.capacity} <span className="text-sm font-normal text-muted-foreground">Persons</span></p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold">Amenities & Features</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {roomType.features?.map((feature, i) => (
                    <div key={i} className="flex items-center text-sm text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      {getFeatureIcon(feature) || <Star className="h-3 w-3 mr-2 text-primary" />}
                      {feature}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <BookingDialog roomType={roomType}>
                  <Button className="w-full text-lg h-12 shadow-lg shadow-primary/20">
                    Book This Category Now
                  </Button>
                </BookingDialog>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {action || (
          <BookingDialog roomType={roomType}>
            <Button className="flex-[2] group-hover:bg-primary/90">
              Book Now <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </BookingDialog>
        )}
      </CardFooter>
    </Card>
  );
}

function Star({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
