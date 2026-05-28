import { Router, type IRouter } from "express";
import { db, menuCategoriesTable, menuItemsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/menu", async (req, res) => {
  try {
    const categories = await db
      .select()
      .from(menuCategoriesTable)
      .orderBy(asc(menuCategoriesTable.displayOrder));

    const items = await db
      .select()
      .from(menuItemsTable)
      .orderBy(asc(menuItemsTable.displayOrder));

    const result = categories.map((cat) => ({
      ...cat,
      items: items.filter((item) => item.categoryId === cat.id),
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch menu");
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

export default router;
