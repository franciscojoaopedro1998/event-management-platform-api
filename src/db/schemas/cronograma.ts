import { pgTable, text, timestamp, time, date, varchar } from "drizzle-orm/pg-core";
import { eventos } from "./evento";

export const cronograma_evento = pgTable("cronograma_evento", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    evento_id: text("evento_id").references(() => eventos.id, { onDelete: "cascade" }).notNull(),
    data: date("data").notNull(),
    hora_inicio: time("hora_inicio").notNull(),
    hora_fim: time("hora_fim").notNull(),
    sala: varchar("sala", { length: 255 }).notNull(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
});

export type CronogramaEvento = typeof cronograma_evento.$inferSelect;
export type NewCronogramaEvento = typeof cronograma_evento.$inferInsert;
