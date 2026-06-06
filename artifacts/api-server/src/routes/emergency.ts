import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, emergencyLogsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { TriggerSosBody, AnalyzeEmergencyBody } from "@workspace/api-zod";
import { analyzeEmergency } from "../lib/gemini";
import { randomBytes } from "crypto";
import { logger } from "../lib/logger";

const router = Router();

async function getUserId(clerkId: string): Promise<number | null> {
  const rows = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return rows[0]?.id ?? null;
}

router.post("/sos", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = TriggerSosBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });

  const userId = await getUserId(clerkId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const trackingToken = randomBytes(16).toString("hex");
  const { latitude, longitude, emergencyType, description } = parsed.data;

  const [log] = await db.insert(emergencyLogsTable).values({
    userId,
    emergencyType,
    status: "active",
    latitude,
    longitude,
    description: description ?? null,
    trackingToken,
  }).returning();

  logger.info({ logId: log.id, emergencyType, userId }, "SOS triggered");
  return res.status(201).json({ ...log, userName: null });
});

router.post("/analyze", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = AnalyzeEmergencyBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });

  try {
    const analysis = await analyzeEmergency(parsed.data.description);
    return res.json(analysis);
  } catch (err) {
    logger.error({ err }, "Emergency analysis failed");
    return res.status(500).json({ error: "AI analysis failed" });
  }
});

router.get("/history", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const userId = await getUserId(clerkId);
  if (!userId) return res.json([]);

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
    .where(eq(emergencyLogsTable.userId, userId))
    .orderBy(desc(emergencyLogsTable.createdAt));

  return res.json(logs.map(l => ({
    ...l,
    latitude: l.latitude ?? null,
    longitude: l.longitude ?? null,
    resolvedAt: l.resolvedAt?.toISOString() ?? null,
    createdAt: l.createdAt.toISOString(),
  })));
});

router.get("/:id", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const id = Number(req.params.id);
  const userId = await getUserId(clerkId);
  if (!userId) return res.status(404).json({ error: "Not found" });

  const rows = await db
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
    .where(eq(emergencyLogsTable.id, id))
    .limit(1);

  if (!rows[0]) return res.status(404).json({ error: "Not found" });
  const l = rows[0];
  return res.json({
    ...l,
    latitude: l.latitude ?? null,
    longitude: l.longitude ?? null,
    resolvedAt: l.resolvedAt?.toISOString() ?? null,
    createdAt: l.createdAt.toISOString(),
  });
});

export default router;
