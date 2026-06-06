import { useState, useEffect } from "react";
import { useGetNearbyServices, getGetNearbyServicesQueryKey, GetNearbyServicesType } from "@workspace/api-client-react";
import { MapPin, Phone, Navigation, Building2, Flame, ShieldAlert, HeartPulse } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function NearbyServices() {
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [type, setType] = useState<GetNearbyServicesType>("all");

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { setLat(pos.coords.latitude); setLng(pos.coords.longitude); },
        () => { toast.error("Could not get location."); }
      );
    }
  }, []);

  const { data: services, isLoading } = useGetNearbyServices(
    { lat: lat!, lng: lng!, type },
    { query: { enabled: !!lat && !!lng, queryKey: getGetNearbyServicesQueryKey({ lat: lat!, lng: lng!, type }) } }
  );

  const getIcon = (type: string) => {
    switch(type) {
      case 'hospital': return <HeartPulse className="text-red-500" />;
      case 'police': return <ShieldAlert className="text-blue-500" />;
      case 'fire': return <Flame className="text-orange-500" />;
      case 'ambulance': return <Navigation className="text-red-500" />;
      default: return <Building2 className="text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nearby Services</h1>
          <p className="text-muted-foreground">Locate critical emergency facilities around you.</p>
        </div>
        <div className="w-full md:w-48">
          <Select value={type} onValueChange={(v) => setType(v as GetNearbyServicesType)}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Services</SelectItem>
              <SelectItem value="hospital">Hospitals</SelectItem>
              <SelectItem value="police">Police Stations</SelectItem>
              <SelectItem value="fire">Fire Departments</SelectItem>
              <SelectItem value="ambulance">Ambulance</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!lat || !lng ? (
        <div className="text-center py-20 text-muted-foreground bg-card/20 rounded-xl border border-border/30 border-dashed">
          <MapPin size={48} className="mx-auto mb-4 opacity-50 animate-pulse" />
          <p>Acquiring GPS location to find nearby services...</p>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl bg-card/50" />)}
        </div>
      ) : services && services.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map(service => (
            <Card key={service.id} className="bg-card/50 backdrop-blur border-border/50 overflow-hidden group hover:border-primary/50 transition-colors">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-background rounded-lg border border-border">
                        {getIcon(service.type)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg leading-none mb-1">{service.name}</h3>
                        <Badge variant="outline" className="uppercase text-[10px] tracking-wider font-bold">
                          {service.type}
                        </Badge>
                      </div>
                    </div>
                    {service.distanceKm && (
                      <div className="text-right">
                        <div className="text-xl font-black text-primary">{service.distanceKm.toFixed(1)}</div>
                        <div className="text-xs text-muted-foreground font-semibold tracking-wide uppercase">KM AWAY</div>
                      </div>
                    )}
                  </div>
                  
                  {service.address && (
                    <div className="flex items-start gap-2 text-muted-foreground text-sm mb-2">
                      <MapPin size={16} className="shrink-0 mt-0.5" />
                      <span>{service.address}</span>
                    </div>
                  )}
                  {service.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <Phone size={16} className="shrink-0" />
                      <span>{service.phone}</span>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-2 border-t border-border/50 divide-x divide-border/50 bg-black/10">
                  <Button variant="ghost" className="rounded-none h-12 font-medium" onClick={() => {
                    if (service.phone) {
                      window.location.href = `tel:${service.phone}`;
                    } else {
                      toast.error("Phone number not available");
                    }
                  }}>
                    <Phone className="mr-2" size={16} /> Call
                  </Button>
                  <Button variant="ghost" className="rounded-none h-12 font-medium" onClick={() => {
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${service.latitude},${service.longitude}`;
                    window.open(url, '_blank');
                  }}>
                    <Navigation className="mr-2" size={16} /> Navigate
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground bg-card/20 rounded-xl border border-border/30 border-dashed">
          <p>No emergency services found nearby.</p>
        </div>
      )}
    </div>
  );
}
