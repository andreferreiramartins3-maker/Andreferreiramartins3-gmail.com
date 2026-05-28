import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, sobrasTable } from "@workspace/db";

const router: IRouter = Router();

// List available leftovers (optionally filter by profile code)
router.get("/sobras", async (req, res) => {
  const rows = await db.select().from(sobrasTable)
    .where(eq(sobrasTable.status, "disponivel"))
    .orderBy(sobrasTable.codigoPerfil, sobrasTable.comprimentoMm);
  res.json(rows);
});

// List ALL sobras (including used)
router.get("/sobras/todas", async (req, res) => {
  const rows = await db.select().from(sobrasTable).orderBy(sobrasTable.criadoEm);
  res.json(rows);
});

// Create sobra manually
router.post("/sobras", async (req, res) => {
  const { codigoPerfil, nomePerfil, comprimentoMm, origemProjetoId, origemDescricao } = req.body as {
    codigoPerfil: string; nomePerfil?: string; comprimentoMm: number;
    origemProjetoId?: number; origemDescricao?: string;
  };
  if (!codigoPerfil || !comprimentoMm) {
    res.status(400).json({ error: "codigoPerfil e comprimentoMm são obrigatórios" });
    return;
  }
  const [row] = await db.insert(sobrasTable).values({
    codigoPerfil, nomePerfil, comprimentoMm, origemProjetoId, origemDescricao, status: "disponivel",
  }).returning();
  res.status(201).json(row);
});

// Mark sobra as used
router.put("/sobras/:id/usar", async (req, res) => {
  const id = parseInt(req.params.id);
  const [row] = await db.update(sobrasTable)
    .set({ status: "usado", usadoEm: new Date() })
    .where(and(eq(sobrasTable.id, id), eq(sobrasTable.status, "disponivel")))
    .returning();
  if (!row) { res.status(404).json({ error: "Sobra não encontrada ou já utilizada" }); return; }
  res.json(row);
});

// Delete sobra
router.delete("/sobras/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(sobrasTable).where(eq(sobrasTable.id, id));
  res.json({ ok: true });
});

export default router;
