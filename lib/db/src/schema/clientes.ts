import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const clientesTable = pgTable("clientes", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  telefone: text("telefone"),
  email: text("email"),
  endereco: text("endereco"),
  obs: text("obs"),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
  atualizadoEm: timestamp("atualizado_em").defaultNow().notNull(),
});

export const insertClienteSchema = createInsertSchema(clientesTable).omit({
  id: true,
  criadoEm: true,
  atualizadoEm: true,
});

export type Cliente = typeof clientesTable.$inferSelect;
export type InsertCliente = z.infer<typeof insertClienteSchema>;
