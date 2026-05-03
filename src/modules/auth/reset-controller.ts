import { Elysia, t } from "elysia";

import { eq, desc, and } from "drizzle-orm";
import { authTruePlugin } from "../auth";
import { account, db, passwordResetRequests, utilizadores } from "../../db";
import { generate_password } from "../../utils/generate_password";


export const resetController = new Elysia({ prefix: "/auth" })
    .use(authTruePlugin)
    .post("/request-reset", async ({ body, set }) => {
        const { email } = body;
        const user = await db.select().from(utilizadores).where(eq(utilizadores.email, email)).limit(1);

        if (user.length === 0) {
            set.status = 404;
            return { error: "Utilizador nao encontrado" };
        }

        const existingRequest = await db.select()
            .from(passwordResetRequests)
            .where(and(
                eq(passwordResetRequests.userId, user[0].id),
                eq(passwordResetRequests.status, "pending")
            ))
            .limit(1);

        if (existingRequest.length > 0) {
            return { message: "Ja existe um pedido pendente para este email." };
        }

        await db.insert(passwordResetRequests).values({
            userId: user[0].id,
            status: "pending",
        });

        return { message: "Pedido enviado com sucesso. Aguarde a aprovacao do administrador." };
    }, {
        body: t.Object({
            email: t.String()
        })
    })
    .guard({ auth: true }, (app) =>
        app.group("/admin", (admin) =>
            admin.onBeforeHandle(({ user, set }: any) => {
                if (user?.role !== "admin") {
                    set.status = 403;
                    return { error: "Apenas administradores podem aceder a esta area." };
                }
            })
                .get("/reset-requests", async () => {


                    return await db.select({
                        id: passwordResetRequests.id,
                        status: passwordResetRequests.status,
                        createdAt: passwordResetRequests.createdAt,
                        userName: utilizadores.name,
                        userEmail: utilizadores.email,
                        userId: utilizadores.id
                    })
                        .from(passwordResetRequests)
                        .innerJoin(utilizadores, eq(passwordResetRequests.userId, utilizadores.id))
                        .orderBy(desc(passwordResetRequests.createdAt));
                })
                .patch("/reset-requests/:id", async ({ params, body, set }) => {
                    const result = await db.update(passwordResetRequests)
                        .set({ status: body.status as any, updatedAt: new Date() })
                        .where(eq(passwordResetRequests.id, params.id))
                        .returning();

                    if (result.length === 0) {
                        set.status = 404;
                        return { error: "Pedido nao encontrado" };
                    }
                    return result[0];
                }, {
                    params: t.Object({ id: t.String() }),
                    body: t.Object({ status: t.String() })
                })
                .post("/manual-reset", async ({ body, set }) => {
                    const { userId, newPassword } = body;

                    const hashedPassword = await generate_password(newPassword);

                    const updatedAccount = await db.update(account)
                        .set({ password: hashedPassword, updatedAt: new Date() })
                        .where(eq(account.userId, userId))
                        .returning();

                    if (updatedAccount.length === 0) {
                        set.status = 404;
                        return { error: "Conta nao encontrada" };
                    }

                    await db.update(passwordResetRequests)
                        .set({ status: "completed", updatedAt: new Date() })
                        .where(and(
                            eq(passwordResetRequests.userId, userId),
                            eq(passwordResetRequests.status, "pending")
                        ));

                    return { message: "Senha alterada com sucesso." };
                }, {
                    body: t.Object({
                        userId: t.String(),
                        newPassword: t.String()
                    })
                })
        )
    );
