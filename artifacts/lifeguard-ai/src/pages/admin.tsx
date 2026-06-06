import { useGetAdminStats, useGetAdminEmergencies, useGetAdminUsers } from "@workspace/api-client-react";
import { Shield, Users, AlertTriangle, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: emergencies, isLoading: emergenciesLoading } = useGetAdminEmergencies();
  const { data: users, isLoading: usersLoading } = useGetAdminUsers();

  const chartData = stats?.byType ? Object.entries(stats.byType).map(([name, value]) => ({
    name: name.replace('_', ' ').toUpperCase(),
    value
  })) : [];

  return (
    <div className="space-y-8">
      <div className="border-b border-border/50 pb-6 flex items-center gap-3">
        <Shield className="text-primary" size={32} />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Admin Command</h1>
          <p className="text-muted-foreground">Platform overview and management.</p>
        </div>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 bg-card/50 rounded-xl" />)}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Total Users <Users size={16} />
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-3xl font-black">{stats.totalUsers}</div></CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Total Emergencies <Activity size={16} />
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-3xl font-black">{stats.totalEmergencies}</div></CardContent>
          </Card>
          <Card className="bg-destructive/10 border-destructive/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-destructive flex items-center justify-between">
                Active Alerts <AlertTriangle size={16} />
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-3xl font-black text-destructive">{stats.activeAlerts}</div></CardContent>
          </Card>
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Emergencies Today <Activity size={16} />
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-3xl font-black">{stats.emergenciesToday}</div></CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle>Emergencies by Type</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-[300px] w-full bg-background" />
            ) : chartData.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}`} />
                    <Tooltip cursor={{fill: 'var(--muted)'}} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }} />
                    <Bar dataKey="value" fill="hsl(0 85% 55%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">No data</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur border-border/50 flex flex-col">
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto max-h-[300px] pr-2">
            {usersLoading ? (
              <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full bg-background" />)}</div>
            ) : users ? (
              <div className="space-y-4">
                {users.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex justify-between items-center bg-background p-3 rounded-lg border border-border">
                    <div>
                      <p className="font-semibold text-sm">{user.fullName || "Unnamed User"}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    {user.isAdmin && <StatusBadge status="ADMIN" />}
                  </div>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle>Global Emergency Log</CardTitle>
        </CardHeader>
        <CardContent>
          {emergenciesLoading ? (
            <Skeleton className="h-[300px] w-full bg-background" />
          ) : emergencies ? (
            <Table>
              <TableHeader className="bg-black/20">
                <TableRow className="border-border/50">
                  <TableHead>Date</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {emergencies.slice(0, 10).map((log) => (
                  <TableRow key={log.id} className="border-border/50">
                    <TableCell>{new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</TableCell>
                    <TableCell className="font-medium">{log.userName || `User #${log.userId}`}</TableCell>
                    <TableCell><StatusBadge type={log.emergencyType} isType /></TableCell>
                    <TableCell><StatusBadge status={log.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
