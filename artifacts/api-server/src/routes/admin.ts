import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, emergencyLogsTable } from "@workspace/db";
import { eq, desc, count, and, gte, sql } from "drizzle-orm";

const router = Router();

async function isAdmin(clerkId: string): Promise<boolean> {
  const rows = await db.select({ isAdmin: usersTable.isAdmin }).from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return rows[0]?.isAdmin ?? false;
}

router.get("/stats", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const admin = await isAdmin(clerkId);
  if (!admin) return res.status(403).json({ error: "Forbidden" });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalUsersRow] = await db.select({ count: count() }).from(usersTable);
  const [totalEmergRow] = await db.select({ count: count() }).from(emergencyLogsTable);
  const [activeRow] = await db.select({ count: count() }).from(emergencyLogsTable).where(eq(emergencyLogsTable.status, "active"));
  const [todayRow] = await db.select({ count: count() }).from(emergencyLogsTable).where(gte(emergencyLogsTable.createdAt, today));

  const byTypeRows = await db
    .select({ type: emergencyLogsTable.emergencyType, cnt: count() })
    .from(emergencyLogsTable)
    .groupBy(emergencyLogsTable.emergencyType);

  const byType: Record<string, number> = {};
  for (const r of byTypeRows) byType[r.type] = Number(r.cnt);

  const recentLogs = await db
    .select({
      id: emergencyLogsTable.id,
      userId: emergencyLogsTable.userId,
      emergencyType: emergencyLogsTable.emergencyType,
      status: emergencyLogsTable.status,
      latitude: emergencyLogsTable.latitude,
      longitude: emergencyLogsTable.longitude,
      description: emergencyLogsTable.description,
      aiAnalysis: emergencyLogsTable.aiAnalysis,
      trackingToken: emergencyLogsTable.trackingToken,
      resolvedAt: emergencyLogsTable.resolvedAt,
      createdAt: emergencyLogsTable.createdAt,
      userName: usersTable.fullName,
    })
    .from(emergencyLogsTable)
    .leftJoin(usersTable, eq(emergencyLogsTable.userId, usersTable.id))
    .orderBy(desc(emergencyLogsTable.createdAt))
    .limit(10);

  return res.json({
    totalUsers: Number(totalUsersRow.count),
    totalEmergencies: Number(totalEmergRow.count),
    activeAlerts: Number(activeRow.count),
    emergenciesToday: Number(todayRow.count),
    byType,
    recentEmergencies: recentLogs.map(l => ({
      ...l,
      latitude: l.latitude ?? null,
      longitude: l.longitude ?? null,
      resolvedAt: l.resolvedAt?.toISOString() ?? null,
      createdAt: l.createdAt.toISOString(),
    })),
  });
});

router.get("/users", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const admin = await isAdmin(clerkId);
  if (!admin) return res.status(403).json({ error: "Forbidden" });

  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  return res.json(users.map(u => ({ ...u, createdAt: u.createdAt.toISOString() })));
});

router.get("/emergencies", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const admin = await isAdmin(clerkId);
  if (!admin) return res.status(403).json({ error: "Forbidden" });

  const logs = await db
    .select({
      id: emergencyLogsTable.id,
      userId: emergencyLogsTable.userId,
      emergencyType: emergencyLogsTable.emergencyType,
      status: emergencyLogsTable.status,
      latitude: emergencyLogsTable.latitude,
      longitude: emergencyLogsTable.longitude,
      description: emergencyLogsTable.description,
      aiAnalysis: emergencyLogsTable.aiAnalysis,
      trackingToken: emergencyLogsTable.trackingToken,
      resolvedAt: emergencyLogsTable.resolvedAt,
      createdAt: emergencyLogsTable.createdAt,
      userName: usersTable.fullName,
    })
    .from(emergencyLogsTable)
    .leftJoin(usersTable, eq(emergencyLogsTable.userId, usersTable.id))
    .orderBy(desc(emergencyLogsTable.createdAt));

  return res.json(logs.map(l => ({
    ...l,
    latitude: l.latitude ?? null,
    longitude: l.longitude ?? null,
    resolvedAt: l.resolvedAt?.toISOString() ?? null,
    createdAt: l.createdAt.toISOString(),
  })));
});

export default router;
