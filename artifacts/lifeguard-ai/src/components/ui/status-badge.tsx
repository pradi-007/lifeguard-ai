import { Badge } from "@/components/ui/badge";

export function StatusBadge({ type, status, isType = false }: { type?: string, status?: string, isType?: boolean }) {
  if (isType && type) {
    const colors: Record<string, string> = {
      medical: "bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/20",
      accident: "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 border-orange-500/20",
      fire: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border-rose-500/20",
      crime: "bg-purple-500/10 text-purple-500 hover:bg-purple-500/20 border-purple-500/20",
      natural_disaster: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-blue-500/20",
      unknown: "bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 border-gray-500/20"
    };
    return <Badge variant="outline" className={colors[type] || colors.unknown}>{type.replace('_', ' ').toUpperCase()}</Badge>;
  }

  if (status) {
    const colors: Record<string, string> = {
      active: "bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20",
      resolved: "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20",
      cancelled: "bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 border-gray-500/20"
    };
    return <Badge variant="outline" className={colors[status] || colors.cancelled}>{status.toUpperCase()}</Badge>;
  }

  return null;
}
