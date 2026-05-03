import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { alertTypeEnum } from "./enums";
import { tarefas } from "./tarefa";
import { utilizadores } from "./auth";




export const alertas = pgTable("alertas", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    tipo: alertTypeEnum("tipo").notNull(),
    mensagem: text("mensagem").notNull(),
    data_envio: timestamp("data_envio"),
    lido: boolean("lido").notNull().default(false),
    tarefa_id: text("tarefa_id").references(() => tarefas.id),
    utilizador_id: text("utilizador_id").references(() => utilizadores.id),
    status: text("status").notNull().default("pendente"), // pendente, enviado, falha
    created_at: timestamp("created_at").defaultNow(),
});

export type Alerta = typeof alertas.$inferSelect;
export type NewAlerta = typeof alertas.$inferInsert;
