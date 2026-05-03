import { relations } from "drizzle-orm";
import { session } from "./session";
import { account } from "./account";
import { utilizadores } from "./utilizador";

export const utilizadoresRelations = relations(utilizadores, ({ many }) => ({
    sessions: many(session),
    accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
    utilizadores: one(utilizadores, {
        fields: [session.userId],
        references: [utilizadores.id],
    }),
}));

export const accountRelations = relations(account, ({ one }) => ({
    utilizadores: one(utilizadores, {
        fields: [account.userId],
        references: [utilizadores.id],
    }),
}));
