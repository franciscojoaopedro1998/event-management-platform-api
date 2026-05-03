import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { utilizadores } from "./utilizador";

export const passwordResetRequests = pgTable("password_reset_requests", {
    id: text("id").primaryKey().$defaultFn(() => Bun.randomUUIDv7()),
    userId: text("user_id")
        .notNull()
        .references(() => utilizadores.id, { onDelete: "cascade" }),
    status: text("status").$type<"pending" | "approved" | "completed" | "rejected">().default("pending").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
});

export type PasswordResetRequest = typeof passwordResetRequests.$inferSelect;
export type NewPasswordResetRequest = typeof passwordResetRequests.$inferInsert;
