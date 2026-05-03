import { jsonb, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { eventos } from "./evento";
import { utilizadores } from "./auth";




export const inscricoes = pgTable("inscricoes", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    evento_id: text("evento_id").references(() => eventos.id),
    utilizador_id: text("utilizador_id").references(() => utilizadores.id),
    disponibilidade_datas: jsonb("disponibilidade_datas").notNull(),
    comentario: text("comentario"),
    created_at: timestamp("created_at").defaultNow(),
});

export type Inscricao = typeof inscricoes.$inferSelect;
export type NewInscricao = typeof inscricoes.$inferInsert;  