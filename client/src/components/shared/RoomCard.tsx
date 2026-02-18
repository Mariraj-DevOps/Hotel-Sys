import { RoomType } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Wifi, Wind, Coffee, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface RoomCardProps {
  roomType: RoomType;
  action?: React.ReactNode;
}

export function RoomCard({ roomType, action }: RoomCardProps) {
  // Feature icons map
  const getFeatureIcon = (feature: string) => {
    const lower = feature.toLowerCase();
    if (lower.includes("wifi")) return <Wifi className="h-3 w-3 mr-1" />;
    if (lower.includes("ac") || lower.includes("air")) return <Wind className="h-3 w-3 mr-1" />;
    if (lower.includes("breakfast")) return <Coffee className="h-3 w-3 mr-1" />;
    return null;
  };

  return (
    <Card className="luxury-card overflow-hidden group h-full flex flex-col">
      <div className="relative aspect-[16/9] overflow-hidden">
        {/* Placeholder image from unsplash - luxury hotel room */}
        <img 
          src={roomType.imageUrl || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop"} 
          alt={roomType.name}
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
          ${roomType.pricePerPerson} <span className="text-muted-foreground font-normal">/ person</span>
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
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {roomType.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mt-2">
          {roomType.features?.slice(0, 3).map((feature, i) => (
            <Badge key={i} variant="secondary" className="text-[10px] px-2 py-0 h-5 font-normal">
              {getFeatureIcon(feature)}
              {feature}
            </Badge>
          ))}
          {(roomType.features?.length || 0) > 3 && (
            <Badge variant="outline" className="text-[10px] px-2 py-0 h-5 font-normal">
              +{roomType.features!.length - 3} more
            </Badge>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="pt-2 border-t bg-muted/10">
        {action || (
          <Link href={`/book?type=${roomType.id}`} className="w-full">
            <Button className="w-full group-hover:bg-primary/90">
              Book Now <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
