import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, technicalSheetsTable, questionsTable, scenariosTable } from "@workspace/db";
import { eq, isNull, sql, ilike, or } from "drizzle-orm";

const router = Router();

async function getCategoryWithStats(id: number) {
  const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id)).limit(1);
  if (!cat[0]) return null;

  const qCount = await db.select({ count: sql<number>`count(*)` }).from(questionsTable).where(eq(questionsTable.categoryId, id));
  const sCount = await db.select({ count: sql<number>`count(*)` }).from(scenariosTable).where(eq(scenariosTable.categoryId, id));
  const sheet = await db.select({ id: technicalSheetsTable.id }).from(technicalSheetsTable).where(eq(technicalSheetsTable.categoryId, id)).limit(1);
  const children = await db.select({ count: sql<number>`count(*)` }).from(categoriesTable).where(eq(categoriesTable.parentId, id));

  return {
    ...cat[0],
    questionCount: Number(qCount[0]?.count ?? 0),
    scenarioCount: Number(sCount[0]?.count ?? 0),
    hasSheet: sheet.length > 0,
    childrenCount: Number(children[0]?.count ?? 0),
  };
}

async function buildCategoryNode(cat: typeof categoriesTable.$inferSelect) {
  const qCount = await db.select({ count: sql<number>`count(*)` }).from(questionsTable).where(eq(questionsTable.categoryId, cat.id));
  const sCount = await db.select({ count: sql<number>`count(*)` }).from(scenariosTable).where(eq(scenariosTable.categoryId, cat.id));
  const sheet = await db.select({ id: technicalSheetsTable.id }).from(technicalSheetsTable).where(eq(technicalSheetsTable.categoryId, cat.id)).limit(1);
  const childRows = await db.select().from(categoriesTable).where(eq(categoriesTable.parentId, cat.id)).orderBy(categoriesTable.sortOrder);

  const children = await Promise.all(childRows.map(buildCategoryNode));

  return {
    ...cat,
    questionCount: Number(qCount[0]?.count ?? 0),
    scenarioCount: Number(sCount[0]?.count ?? 0),
    hasSheet: sheet.length > 0,
    childrenCount: childRows.length,
    children,
  };
}

// GET /categories
router.get("/categories", async (req, res) => {
  try {
    const parentIdParam = req.query.parentId;
    let parentCondition;

    if (parentIdParam === undefined || parentIdParam === null || parentIdParam === "") {
      parentCondition = isNull(categoriesTable.parentId);
    } else {
      parentCondition = eq(categoriesTable.parentId, Number(parentIdParam));
    }

    const cats = await db.select().from(categoriesTable).where(parentCondition).orderBy(categoriesTable.sortOrder);

    const result = await Promise.all(cats.map(buildCategoryNode));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /categories/search
router.get("/categories/search", async (req, res) => {
  try {
    const q = String(req.query.q || "");
    if (!q) return res.json([]);

    const cats = await db.select().from(categoriesTable).where(
      or(
        ilike(categoriesTable.name, `%${q}%`),
        ilike(categoriesTable.description, `%${q}%`)
      )
    ).limit(20);

    const result = await Promise.all(cats.map(async (cat) => {
      const childRows = await db.select({ count: sql<number>`count(*)` }).from(categoriesTable).where(eq(categoriesTable.parentId, cat.id));
      const sheet = await db.select({ id: technicalSheetsTable.id }).from(technicalSheetsTable).where(eq(technicalSheetsTable.categoryId, cat.id)).limit(1);
      return {
        ...cat,
        questionCount: 0,
        scenarioCount: 0,
        hasSheet: sheet.length > 0,
        childrenCount: Number(childRows[0]?.count ?? 0),
        children: [],
      };
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /categories/:id
router.get("/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cat = await getCategoryWithStats(id);
    if (!cat) return res.status(404).json({ error: "Catégorie non trouvée" });

    const childRows = await db.select().from(categoriesTable).where(eq(categoriesTable.parentId, id)).orderBy(categoriesTable.sortOrder);
    const children = await Promise.all(childRows.map(buildCategoryNode));

    // Build breadcrumb
    const breadcrumb: { id: number; name: string }[] = [];
    let current = cat;
    while (current.parentId) {
      const parent = await db.select().from(categoriesTable).where(eq(categoriesTable.id, current.parentId)).limit(1);
      if (parent[0]) {
        breadcrumb.unshift({ id: parent[0].id, name: parent[0].name });
        current = parent[0] as typeof cat;
      } else break;
    }

    res.json({
      ...cat,
      children,
      breadcrumb,
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// GET /sheets/:categoryId
router.get("/sheets/:categoryId", async (req, res) => {
  try {
    const categoryId = Number(req.params.categoryId);
    const sheet = await db.select().from(technicalSheetsTable).where(eq(technicalSheetsTable.categoryId, categoryId)).limit(1);
    if (!sheet[0]) return res.status(404).json({ error: "Fiche non trouvée" });

    const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.id, categoryId)).limit(1);

    res.json({
      ...sheet[0],
      categoryName: cat[0]?.name ?? "",
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
