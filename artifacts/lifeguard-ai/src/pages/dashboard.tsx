import { useGetEmergencyHistory, useGetMyProfile } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ShieldAlert, Activity, MapPin, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: profile } = useGetMyProfile();
  const { data: history, isLoading: historyLoading } = useGetEmergencyHistory();

  const activeEmergencies = history?.filter(h => h.status === 'active') || [];
  const recentEmergencies = history?.slice(0, 3) || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {profile?.fullName?.split(' ')[0] || 'Guardian'}</h1>
        <p className="text-muted-foreground">Your emergency response center is active.</p>
      </div>

      <div className="flex justify-center py-10 md:py-16">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link href="/sos">
            <div className="relative cursor-pointer group">
              <div className="absolute inset-0 bg-destructive/30 rounded-full blur-2xl animate-pulse group-hover:bg-destructive/50 transition-all duration-500"></div>
              <div className="relative bg-destructive/10 border border-destructive/30 w-56 h-56 md:w-64 md:h-64 rounded-full flex items-center justify-center backdrop-blur-sm">
                <div className="bg-destructive shadow-[0_0_50px_rgba(220,38,38,0.7)] w-40 h-40 md:w-48 md:h-48 rounded-full flex flex-col items-center justify-center text-white gap-2 border-4 border-white/10">
                  <ShieldAlert size={48} className="md:w-14 md:h-14" />
                  <span className="font-black text-3xl md:text-4xl tracking-widest">SOS</span>
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${activeEmergencies.length > 0 ? 'text-destructive' : 'text-foreground'}`}>
              {activeEmergencies.length}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{history?.length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Medical Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-primary">{profile?.bloodGroup || 'Incomplete'}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/analyze" className="block">
          <Card className="bg-card/50 backdrop-blur border-border/50 hover:bg-card/80 transition-colors h-full">
            <CardContent className="p-6 flex items-center justify-between h-full">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-secondary/20 text-secondary rounded-lg">
                  <Activity size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">AI Analyzer</h3>
                  <p className="text-sm text-muted-foreground">Evaluate a situation</p>
                </div>
              </div>
              <ChevronRight className="text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/services" className="block">
          <Card className="bg-card/50 backdrop-blur border-border/50 hover:bg-card/80 transition-colors h-full">
            <CardContent className="p-6 flex items-center justify-between h-full">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-accent/20 text-accent rounded-lg">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Nearby Services</h3>
                  <p className="text-sm text-muted-foreground">Hospitals, Police, Fire</p>
                </div>
              </div>
              <ChevronRight className="text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="space-y-4 pb-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Recent Emergencies</h2>
          <Link href="/history" className="text-sm text-primary hover:text-primary/80 font-medium">View All</Link>
        </div>
        <div className="flex flex-col gap-3">
          {historyLoading ? (
            [1,2].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl bg-card/50" />)
          ) : recentEmergencies.length > 0 ? (
            recentEmergencies.map(log => (
              <Card key={log.id} className="bg-card/50 backdrop-blur border-border/50 overflow-hidden">
                <CardContent className="p-0 flex flex-col sm:flex-row sm:items-center justify-between">
                  <div className="p-4 flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <StatusBadge type={log.emergencyType} isType />
                      <StatusBadge status={log.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">{new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    {log.description && (
                      <p className="text-sm mt-2 line-clamp-1 opacity-80">{log.description}</p>
                    )}
                  </div>
                  <div className="p-4 pt-0 sm:pt-4 border-t sm:border-t-0 sm:border-l border-border/30 bg-black/10 flex items-center justify-center shrink-0">
                    <Link href={`/history`}>
                      <Button variant="ghost" size="sm" className="w-full sm:w-auto font-medium">View Details</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-card/20 rounded-xl border border-border/30 border-dashed">
              No emergency history available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
