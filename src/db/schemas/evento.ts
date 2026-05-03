import { jsonb, numeric, pgTable, text, timestamp, varchar, date } from "drizzle-orm/pg-core";
import { utilizadores } from "./auth";
import { departamentos } from "./departamento";





export const eventos = pgTable("eventos", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    nome: varchar("nome", { length: 255 }).notNull(),
    descricao: text("descricao"),
    objetivo: text("objetivo"),
    custo_estimado: numeric("custo_estimado", { precision: 10, scale: 2 }).notNull(),
    custo_real: numeric("custo_real", { precision: 10, scale: 2 }).notNull(),
    metas: text("metas"),
    data_inicio: date("data_inicio"),
    data_fim: date("data_fim"),
    responsavel_id: text("responsavel_id").references(() => utilizadores.id),
    departamento_id: text("departamento_id").references(() => departamentos.id),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
});

export type Evento = typeof eventos.$inferSelect;
export type NewEvento = typeof eventos.$inferInsert;