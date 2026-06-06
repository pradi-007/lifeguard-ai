import { useState, useEffect } from "react";
import { useTriggerSos, SosInputEmergencyType } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { ShieldAlert, MapPin, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";

export default function SOS() {
  const [step, setStep] = useState<"trigger" | "details" | "sent">("trigger");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [type, setType] = useState<SosInputEmergencyType>("unknown");
  const [description, setDescription] = useState("");
  const [token, setToken] = useState("");

  const triggerSos = useTriggerSos();

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { setLat(pos.coords.latitude); setLng(pos.coords.longitude); },
        (err) => { toast.error("Could not get location."); console.error(err); }
      );
    }
  }, []);

  const handleTrigger = () => {
    if (!lat || !lng) {
      toast.error("Waiting for GPS coordinates. Please allow location access.");
      return;
    }
    setStep("details");
  };

  const handleSend = () => {
    if (!lat || !lng) return;
    
    triggerSos.mutate(
      { data: { latitude: lat, longitude: lng, emergencyType: type, description } },
      {
        onSuccess: (data) => {
          if (data.trackingToken) setToken(data.trackingToken);
          setStep("sent");
          toast.success("SOS Alert Sent Successfully");
        },
        onError: () => {
          toast.error("Failed to send SOS alert.");
        }
      }
    );
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col items-center justify-center min-h-[80vh] py-8">
      {step === "trigger" && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-10 w-full">
          <div className="text-center space-y-3">
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-destructive">EMERGENCY SOS</h1>
            <p className="text-muted-foreground text-lg">Tap the button to instantly alert services.</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleTrigger}
            className="relative group focus:outline-none"
          >
            <div className="absolute inset-0 bg-destructive/40 rounded-full blur-[50px] animate-pulse group-hover:bg-destructive/60 transition-all duration-500"></div>
            <div className="relative bg-destructive/10 border border-destructive/30 w-64 h-64 md:w-[320px] md:h-[320px] rounded-full flex items-center justify-center backdrop-blur-md">
              <div className="bg-destructive shadow-[0_0_60px_rgba(220,38,38,0.8)] w-48 h-48 md:w-60 md:h-60 rounded-full flex flex-col items-center justify-center text-white gap-4 border-4 border-destructive-foreground/20">
                <ShieldAlert size={64} className="md:w-20 md:h-20" />
                <span className="font-black text-4xl md:text-5xl tracking-widest">SOS</span>
              </div>
            </div>
          </motion.button>

          <div className="flex items-center gap-2 px-5 py-3 bg-card/50 rounded-full backdrop-blur border border-border/50 mt-4">
            <MapPin size={18} className={lat ? "text-primary" : "text-muted-foreground animate-pulse"} />
            <span className="text-sm font-medium">
              {lat && lng ? `GPS Active: ${lat.toFixed(4)}, ${lng.toFixed(4)}` : "Acquiring location..."}
            </span>
          </div>
        </motion.div>
      )}

      {step === "details" && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-6">
          <div className="flex items-center gap-4 text-destructive border-b border-border/50 pb-5">
            <div className="p-3 bg-destructive/10 rounded-full">
              <AlertTriangle size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Emergency Details</h2>
              <p className="text-sm text-muted-foreground">Provide info or send immediately.</p>
            </div>
          </div>

          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">Type of Emergency</label>
                <Select value={type} onValueChange={(v) => setType(v as SosInputEmergencyType)}>
                  <SelectTrigger className="w-full bg-background border-border h-12 text-lg">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="medical">Medical Emergency</SelectItem>
                    <SelectItem value="accident">Accident</SelectItem>
                    <SelectItem value="fire">Fire</SelectItem>
                    <SelectItem value="crime">Crime / Violence</SelectItem>
                    <SelectItem value="natural_disaster">Natural Disaster</SelectItem>
                    <SelectItem value="unknown">Unknown / Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">Description (Optional)</label>
                <Textarea
                  placeholder="Briefly describe the situation..."
                  className="min-h-[120px] bg-background border-border text-lg resize-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Button variant="outline" className="flex-1 h-14 text-lg font-medium border-border/50" onClick={() => setStep("trigger")}>Cancel</Button>
            <Button
              className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-black text-lg h-14 tracking-wide shadow-[0_0_20px_rgba(220,38,38,0.4)]"
              onClick={handleSend}
              disabled={triggerSos.isPending}
            >
              {triggerSos.isPending ? "SENDING..." : "SEND SOS NOW"}
            </Button>
          </div>
        </motion.div>
      )}

      {step === "sent" && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-8 w-full text-center py-10">
          <div className="relative">
            <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="w-32 h-32 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 border-2 border-green-500/30 relative z-10">
              <CheckCircle2 size={64} />
            </div>
          </div>
          
          <div className="space-y-3">
            <h2 className="text-4xl font-black tracking-tight text-foreground">SOS Transmitted</h2>
            <p className="text-muted-foreground text-xl">Help has been notified. Stay calm.</p>
          </div>
          
          {token && (
            <Card className="w-full bg-card/30 backdrop-blur border-border/50 border-dashed">
              <CardContent className="p-6 space-y-4">
                <p className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">Live Tracking Link</p>
                <div className="p-4 bg-background rounded-xl text-sm font-mono break-all text-primary border border-primary/20 select-all">
                  {window.location.origin}/track/{token}
                </div>
                <Button variant="outline" className="w-full h-12 font-semibold" onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/track/${token}`);
                  toast.success("Copied to clipboard");
                }}>
                  Copy Link to Share
                </Button>
              </CardContent>
            </Card>
          )}

          <Link href="/dashboard" className="w-full mt-4">
            <Button variant="default" className="w-full h-14 text-lg font-bold bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              Return to Dashboard
            </Button>
          </Link>
        </motion.div>
      )}
    </div>
  );
}
