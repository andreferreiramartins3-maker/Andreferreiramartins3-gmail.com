import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, projetosTable, projetoItensTable, sobrasTable } from "@workspace/db";

const router: IRouter = Router();

// List all projects (with client name join)
router.get("/projetos", async (req, res) => {
  const rows = await db.select().from(projetosTable).orderBy(projetosTable.criadoEm);
  res.json(rows);
});

// Create project
router.post("/projetos", async (req, res) => {
  const { clienteId, titulo, observacoes } = req.body as {
    clienteId?: number; titulo: string; observacoes?: string;
  };
  if (!titulo?.trim()) { res.status(400).json({ error: "Título obrigatório" }); return; }
  const [row] = await db.insert(projetosTable)
    .values({ clienteId: clienteId || null, titulo: titulo.trim(), observacoes })
    .returning();
  res.status(201).json(row);
});

// Get project with items + associated sobras
router.get("/projetos/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [projeto] = await db.select().from(projetosTable).where(eq(projetosTable.id, id));
  if (!projeto) { res.status(404).json({ error: "Projeto não encontrado" }); return; }
  const itens = await db.select().from(projetoItensTable).where(eq(projetoItensTable.projetoId, id));
  const sobras = await db.select().from(sobrasTable).where(eq(sobrasTable.origemProjetoId, id));
  res.json({ ...projeto, itens, sobras });
});

// Update project
router.put("/projetos/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { titulo, observacoes, status, clienteId } = req.body as {
    titulo?: string; observacoes?: string; status?: string; clienteId?: number;
  };
  const [row] = await db.update(projetosTable)
    .set({ ...(titulo ? { titulo } : {}), ...(observacoes !== undefined ? { observacoes } : {}), ...(status ? { status } : {}), ...(clienteId ? { clienteId } : {}), atualizadoEm: new Date() })
    .where(eq(projetosTable.id, id))
    .returning();
  if (!row) { res.status(404).json({ error: "Projeto não encontrado" }); return; }
  res.json(row);
});

// Delete project
router.delete("/projetos/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(projetosTable).where(eq(projetosTable.id, id));
  res.json({ ok: true });
});

// Save items + leftovers for a project (replaces existing items)
router.post("/projetos/:id/salvar-corte", async (req, res) => {
  const projetoId = parseInt(req.params.id);
  const { itens, sobrasGeradas } = req.body as {
    itens: Array<{ linha: string; tipo: string; largura: number; altura: number; qtd: number; obs?: string }>;
    sobrasGeradas: Array<{ codigoPerfil: string; nomePerfil?: string; comprimentoMm: number; origemDescricao?: string }>;
  };

  // Replace items
  await db.delete(projetoItensTable).where(eq(projetoItensTable.projetoId, projetoId));
  if (itens?.length) {
    await db.insert(projetoItensTable).values(itens.map(i => ({ ...i, projetoId })));
  }

  // Insert new sobras (don't delete old ones — they may already be in use)
  if (sobrasGeradas?.length) {
    await db.insert(sobrasTable).values(
      sobrasGeradas.map(s => ({ ...s, origemProjetoId: projetoId, status: "disponivel" }))
    );
  }

  res.json({ ok: true });
});

export default router;
