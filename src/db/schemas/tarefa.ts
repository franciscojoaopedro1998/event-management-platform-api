import { numeric, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

import { atividades } from "./atividade";
import { taskStatusEnum } from "./enums";
import { utilizadores } from "./auth";
import { departamentos } from "./departamento";




export const tarefas = pgTable("tarefas", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    nome: varchar("nome", { length: 255 }).notNull(),
    descricao: text("descricao"),
    valor: numeric("valor", { precision: 10, scale: 2 }).notNull(),
    data_inicio: timestamp("data_inicio"),
    data_limite: timestamp("data_limite"),
    estado: taskStatusEnum("estado").notNull(),
    atividade_id: text("atividade_id").references(() => atividades.id),
    executor_id: text("executor_id").references(() => utilizadores.id),
    departamento_id: text("departamento_id").references(() => departamentos.id),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
});

export type Tarefa = typeof tarefas.$inferSelect;
export type NewTarefa = typeof tarefas.$inferInsert;