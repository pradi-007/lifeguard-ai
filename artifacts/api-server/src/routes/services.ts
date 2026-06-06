import { Router } from "express";
import { getAuth } from "@clerk/express";

const router = Router();

interface Service {
  id: string;
  name: string;
  type: "hospital" | "police" | "fire" | "ambulance";
  address: string | null;
  phone: string | null;
  latitude: number;
  longitude: number;
  distanceKm: number;
  estimatedMinutes: number | null;
}

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function generateNearbyServices(lat: number, lng: number, type: string): Service[] {
  const offsets: [string, "hospital" | "police" | "fire" | "ambulance", string, string][] = [
    ["City General Hospital", "hospital", "+1-555-0101", "123 Main St"],
    ["St. Mary Medical Center", "hospital", "+1-555-0102", "456 Oak Ave"],
    ["Central Police Station", "police", "+1-555-0201", "789 Park Blvd"],
    ["District Police HQ", "police", "+1-555-0202", "321 Justice Ave"],
    ["Fire Station No. 1", "fire", "+1-555-0301", "654 Elm Street"],
    ["Emergency Ambulance Hub", "ambulance", "+1-555-0401", "987 Care Lane"],
  ];

  const services: Service[] = offsets
    .filter(([, t]) => type === "all" || t === type)
    .map(([name, stype, phone, address], i) => {
      const dlat = (Math.sin(i * 1.3) * 0.02) + 0.005;
      const dlng = (Math.cos(i * 1.7) * 0.02) + 0.005;
      const sLat = lat + dlat;
      const sLng = lng + dlng;
      const dist = distanceKm(lat, lng, sLat, sLng);
      return {
        id: `service-${i + 1}`,
        name,
        type: stype,
        address,
        phone,
        latitude: sLat,
        longitude: sLng,
        distanceKm: Math.round(dist * 10) / 10,
        estimatedMinutes: Math.round(dist * 4),
      };
    });

  return services.sort((a, b) => a.distanceKm - b.distanceKm);
}

router.get("/nearby", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const lat = parseFloat(req.query.lat as string);
  const lng = parseFloat(req.query.lng as string);
  const type = (req.query.type as string) || "all";

  if (isNaN(lat) || isNaN(lng)) {
    return res.status(400).json({ error: "Invalid lat/lng" });
  }

  const services = generateNearbyServices(lat, lng, type);
  return res.json(services);
});

export default router;
