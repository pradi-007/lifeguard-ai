import { useGetEmergencyHistory } from "@workspace/api-client-react";
import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function History() {
  const { data: history, isLoading } = useGetEmergencyHistory();

  return (
    <div className="space-y-6">
      <div className="border-b border-border/50 pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Emergency History</h1>
        <p className="text-muted-foreground">Log of all your past emergency triggers and analyses.</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-[400px] w-full rounded-xl bg-card/50" />
      ) : history && history.length > 0 ? (
        <Card className="bg-card/50 backdrop-blur border-border/50 overflow-hidden">
          <Table>
            <TableHeader className="bg-black/20">
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((log) => (
                <TableRow key={log.id} className="border-border/50 hover:bg-muted/50">
                  <TableCell className="font-medium">
                    {new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                  </TableCell>
                  <TableCell><StatusBadge type={log.emergencyType} isType /></TableCell>
                  <TableCell><StatusBadge status={log.status} /></TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="font-semibold text-primary">Details</Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px] bg-card border-border">
                        <DialogHeader>
                          <DialogTitle>Emergency Log Details</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground font-semibold">DATE</p>
                              <p className="font-medium">{new Date(log.createdAt).toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground font-semibold">STATUS & TYPE</p>
                              <div className="flex gap-2 mt-1">
                                <StatusBadge type={log.emergencyType} isType />
                                <StatusBadge status={log.status} />
                              </div>
                            </div>
                          </div>
                          
                          {(log.latitude && log.longitude) && (
                            <div>
                              <p className="text-sm text-muted-foreground font-semibold">LOCATION</p>
                              <p className="font-medium font-mono text-sm">{log.latitude.toFixed(6)}, {log.longitude.toFixed(6)}</p>
                            </div>
                          )}

                          {log.description && (
                            <div>
                              <p className="text-sm text-muted-foreground font-semibold">DESCRIPTION</p>
                              <p className="font-medium bg-background p-3 rounded-lg border border-border mt-1">{log.description}</p>
                            </div>
                          )}

                          {log.trackingToken && (
                            <div>
                              <p className="text-sm text-muted-foreground font-semibold">TRACKING LINK</p>
                              <p className="font-mono text-xs bg-background p-2 rounded border border-border break-all mt-1">
                                {window.location.origin}/track/{log.trackingToken}
                              </p>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <div className="text-center py-20 text-muted-foreground bg-card/20 rounded-xl border border-border/30 border-dashed flex flex-col items-center">
          <Clock size={48} className="mb-4 opacity-50" />
          <p className="text-lg font-medium">No history available.</p>
          <p className="text-sm mt-1">Your emergency log is clean.</p>
        </div>
      )}
    </div>
  );
}
