import { pgTable, timestamp, text, boolean } from "drizzle-orm/pg-core";
import { userRoleEnum } from "../enums";
import { departamentos } from "../departamento";



export const utilizadores = pgTable("utilizadores", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    departamento_id: text("departamento_id").references(() => departamentos.id),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => /* @__PURE__ */ new Date())
        .notNull(),
    role: userRoleEnum("role").notNull(),
    telefone: text("telefone"),
});

export type Utilizador = typeof utilizadores.$inferSelect;
export type NewUtilizador = typeof utilizadores.$inferInsert;