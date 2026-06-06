import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateMyProfileBody } from "@workspace/api-zod";

const router = Router();

async function getOrCreateUser(clerkId: string, email: string, fullName?: string) {
  const existing = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  if (existing.length > 0) return existing[0];
  const [created] = await db.insert(usersTable).values({ clerkId, email, fullName: fullName ?? null }).returning();
  return created;
}

router.get("/me", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const email = "";
  const fullName = undefined;

  const user = await getOrCreateUser(userId, email, fullName);
  return res.json(user);
});

router.put("/me", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });

  const existing = await db.select().from(usersTable).where(eq(usersTable.clerkId, userId)).limit(1);
  if (existing.length === 0) return res.status(404).json({ error: "User not found" });

  const [updated] = await db
    .update(usersTable)
    .set(parsed.data)
    .where(eq(usersTable.clerkId, userId))
    .returning();

  return res.json(updated);
});

export default router;
