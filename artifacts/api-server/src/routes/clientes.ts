import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, clientesTable, projetosTable } from "@workspace/db";

const router: IRouter = Router();

// List all clients
router.get("/clientes", async (req, res) => {
  const rows = await db.select().from(clientesTable).orderBy(clientesTable.nome);
  res.json(rows);
});

// Create client
router.post("/clientes", async (req, res) => {
  const { nome, telefone, email, endereco, obs } = req.body as {
    nome: string; telefone?: string; email?: string; endereco?: string; obs?: string;
  };
  if (!nome?.trim()) { res.status(400).json({ error: "Nome obrigatório" }); return; }
  const [row] = await db.insert(clientesTable).values({ nome: nome.trim(), telefone, email, endereco, obs }).returning();
  res.status(201).json(row);
});

// Get client + their projects
router.get("/clientes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [cliente] = await db.select().from(clientesTable).where(eq(clientesTable.id, id));
  if (!cliente) { res.status(404).json({ error: "Cliente não encontrado" }); return; }
  const projetos = await db.select().from(projetosTable).where(eq(projetosTable.clienteId, id)).orderBy(projetosTable.criadoEm);
  res.json({ ...cliente, projetos });
});

// Update client
router.put("/clientes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { nome, telefone, email, endereco, obs } = req.body as {
    nome?: string; telefone?: string; email?: string; endereco?: string; obs?: string;
  };
  const [row] = await db.update(clientesTable)
    .set({ ...(nome ? { nome } : {}), telefone, email, endereco, obs, atualizadoEm: new Date() })
    .where(eq(clientesTable.id, id))
    .returning();
  if (!row) { res.status(404).json({ error: "Cliente não encontrado" }); return; }
  res.json(row);
});

// Delete client
router.delete("/clientes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(clientesTable).where(eq(clientesTable.id, id));
  res.json({ ok: true });
});

export default router;
