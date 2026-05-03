import { numeric, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { utilizadores } from "./auth";
import { eventos } from "./evento";
import { departamentos } from "./departamento";





export const atividades = pgTable("atividades", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    nome: varchar("nome", { length: 255 }).notNull(),
    descricao: text("descricao"),
    objetivo_especifico: text("objetivo_especifico"),
    custo_estimado: numeric("custo_estimado", { precision: 10, scale: 2 }).notNull(),
    data: timestamp("data"),
    hora_inicio: text("hora_inicio"),
    hora_fim: text("hora_fim"),
    evento_id: text("evento_id").references(() => eventos.id),
    responsavel_id: text("responsavel_id").references(() => utilizadores.id),
    departamento_id: text("departamento_id").references(() => departamentos.id),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
});

export type Atividade = typeof atividades.$inferSelect;
export type NewAtividade = typeof atividades.$inferInsert;