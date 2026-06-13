import { PageWrapper } from "@/components/layout/PageWrapper";
import { useRoomTypes } from "@/hooks/use-rooms";
import { RoomCard } from "@/components/shared/RoomCard";
import { RoomType } from "@shared/schema";
import { Loader2 } from "lucide-react";

export default function Book() {
    const { data: roomTypes, isLoading } = useRoomTypes();

    return (
        <PageWrapper>
            <div className="container py-10 px-4 md:px-6">
                <div className="mb-12">
                    <h1 className="text-4xl font-display font-bold mb-4">Book Your Stay</h1>
                    <p className="text-muted-foreground text-lg max-w-2xl">
                        Select the perfect room for your luxury experience. All our rooms are meticulously designed for your comfort.
                    </p>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center h-[40vh]">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {roomTypes?.map((type: RoomType) => (
                            <RoomCard key={type.id} roomType={type} />
                        ))}
                    </div>
                )}
            </div>
        </PageWrapper>
    );
}
