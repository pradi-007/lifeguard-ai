import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, emergencyContactsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateContactBody, UpdateContactBody } from "@workspace/api-zod";

const router = Router();

async function getUserId(clerkId: string): Promise<number | null> {
  const rows = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return rows[0]?.id ?? null;
}

router.get("/", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const userId = await getUserId(clerkId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const contacts = await db.select().from(emergencyContactsTable).where(eq(emergencyContactsTable.userId, userId));
  return res.json(contacts);
});

router.post("/", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const parsed = CreateContactBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });

  const userId = await getUserId(clerkId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const [contact] = await db.insert(emergencyContactsTable).values({ userId, ...parsed.data }).returning();
  return res.status(201).json(contact);
});

router.put("/:id", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const id = Number(req.params.id);
  const parsed = UpdateContactBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });

  const userId = await getUserId(clerkId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const [updated] = await db
    .update(emergencyContactsTable)
    .set(parsed.data)
    .where(and(eq(emergencyContactsTable.id, id), eq(emergencyContactsTable.userId, userId)))
    .returning();

  if (!updated) return res.status(404).json({ error: "Contact not found" });
  return res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const { userId: clerkId } = getAuth(req);
  if (!clerkId) return res.status(401).json({ error: "Unauthorized" });

  const id = Number(req.params.id);
  const userId = await getUserId(clerkId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  await db.delete(emergencyContactsTable)
    .where(and(eq(emergencyContactsTable.id, id), eq(emergencyContactsTable.userId, userId)));

  return res.status(204).send();
});

export default router;
