import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { clientesTable } from "./clientes";

export const projetosTable = pgTable("projetos", {
  id: serial("id").primaryKey(),
  clienteId: integer("cliente_id").references(() => clientesTable.id, { onDelete: "cascade" }),
  titulo: text("titulo").notNull(),
  observacoes: text("observacoes"),
  status: text("status").notNull().default("ativo"),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
  atualizadoEm: timestamp("atualizado_em").defaultNow().notNull(),
});

export const projetoItensTable = pgTable("projeto_itens", {
  id: serial("id").primaryKey(),
  projetoId: integer("projeto_id").notNull().references(() => projetosTable.id, { onDelete: "cascade" }),
  linha: text("linha").notNull(),
  tipo: text("tipo").notNull(),
  largura: integer("largura").notNull(),
  altura: integer("altura").notNull(),
  qtd: integer("qtd").notNull().default(1),
  obs: text("obs"),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
});

export const insertProjetoSchema = createInsertSchema(projetosTable).omit({
  id: true,
  criadoEm: true,
  atualizadoEm: true,
});

export const insertProjetoItemSchema = createInsertSchema(projetoItensTable).omit({
  id: true,
  criadoEm: true,
});

export type Projeto = typeof projetosTable.$inferSelect;
export type ProjetoItem = typeof projetoItensTable.$inferSelect;
export type InsertProjeto = z.infer<typeof insertProjetoSchema>;
export type InsertProjetoItem = z.infer<typeof insertProjetoItemSchema>;
