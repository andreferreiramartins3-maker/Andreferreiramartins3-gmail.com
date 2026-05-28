import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { projetosTable } from "./projetos";

export const sobrasTable = pgTable("sobras", {
  id: serial("id").primaryKey(),
  codigoPerfil: text("codigo_perfil").notNull(),
  nomePerfil: text("nome_perfil"),
  comprimentoMm: integer("comprimento_mm").notNull(),
  origemProjetoId: integer("origem_projeto_id").references(() => projetosTable.id, { onDelete: "set null" }),
  origemDescricao: text("origem_descricao"),
  status: text("status").notNull().default("disponivel"),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
  usadoEm: timestamp("usado_em"),
});

export const insertSobraSchema = createInsertSchema(sobrasTable).omit({
  id: true,
  criadoEm: true,
  usadoEm: true,
});

export type Sobra = typeof sobrasTable.$inferSelect;
export type InsertSobra = z.infer<typeof insertSobraSchema>;
