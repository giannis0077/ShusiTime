import { Router, type IRouter } from "express";
import { db, menuCategoriesTable, menuItemsTable, insertMenuCategorySchema, insertMenuItemSchema } from "@workspace/db";
import { eq } from "drizzle-orm";
import { adminAuth } from "../middlewares/adminAuth";
import { z } from "zod/v4";

const router: IRouter = Router();

router.use(adminAuth);

router.post("/login", (_req, res) => {
  res.json({ ok: true });
});

router.get("/categories", async (req, res) => {
  try {
    const cats = await db.select().from(menuCategoriesTable).orderBy(menuCategoriesTable.displayOrder);
    res.json(cats);
  } catch (err) {
    req.log.error({ err }, "Failed to list categories");
    res.status(500).json({ error: "Failed to list categories" });
  }
});

router.post("/categories", async (req, res) => {
  const parsed = insertMenuCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid data", issues: parsed.error.issues });
    return;
  }
  try {
    const [cat] = await db.insert(menuCategoriesTable).values(parsed.data).returning();
    res.status(201).json(cat);
  } catch (err) {
    req.log.error({ err }, "Failed to create category");
    res.status(500).json({ error: "Failed to create category" });
  }
});

router.put("/categories/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const schema = insertMenuCategorySchema.partial();
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid data", issues: parsed.error.issues });
    return;
  }
  try {
    const [cat] = await db
      .update(menuCategoriesTable)
      .set(parsed.data)
      .where(eq(menuCategoriesTable.id, id))
      .returning();
    if (!cat) { res.status(404).json({ error: "Not found" }); return; }
    res.json(cat);
  } catch (err) {
    req.log.error({ err }, "Failed to update category");
    res.status(500).json({ error: "Failed to update category" });
  }
});

router.delete("/categories/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  try {
    await db.delete(menuCategoriesTable).where(eq(menuCategoriesTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete category");
    res.status(500).json({ error: "Failed to delete category" });
  }
});

router.get("/items", async (req, res) => {
  try {
    const items = await db.select().from(menuItemsTable).orderBy(menuItemsTable.displayOrder);
    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Failed to list items");
    res.status(500).json({ error: "Failed to list items" });
  }
});

router.post("/items", async (req, res) => {
  const parsed = insertMenuItemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid data", issues: parsed.error.issues });
    return;
  }
  try {
    const [item] = await db.insert(menuItemsTable).values(parsed.data).returning();
    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to create item");
    res.status(500).json({ error: "Failed to create item" });
  }
});

router.put("/items/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const schema = insertMenuItemSchema.partial();
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid data", issues: parsed.error.issues });
    return;
  }
  try {
    const [item] = await db
      .update(menuItemsTable)
      .set(parsed.data)
      .where(eq(menuItemsTable.id, id))
      .returning();
    if (!item) { res.status(404).json({ error: "Not found" }); return; }
    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to update item");
    res.status(500).json({ error: "Failed to update item" });
  }
});

router.delete("/items/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  try {
    await db.delete(menuItemsTable).where(eq(menuItemsTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete item");
    res.status(500).json({ error: "Failed to delete item" });
  }
});

export default router;
