import { pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const departamentos = pgTable("departamentos", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    nome: varchar("nome", { length: 255 }).notNull(),
    descricao: text("descricao"),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
});

export type Departamento = typeof departamentos.$inferSelect;
export type NewDepartamento = typeof departamentos.$inferInsert;
