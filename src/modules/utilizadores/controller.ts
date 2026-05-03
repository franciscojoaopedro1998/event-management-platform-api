import Elysia, { t } from "elysia";
import { getUtilizadores, updateUtilizador } from "./handler";
import { authTruePlugin } from "../auth";
import { utilizador_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";

export const utilizadoresController = new Elysia({ prefix: "/utilizadores", tags: ["Utilizadores"] })
    .use(authTruePlugin)
    .use(utilizador_models)
    .get("/", async ({ user, query }) => {
        const isAdmin = user.role === "admin";

        if (!isAdmin && !user.departamento_id) {
            return handler_success_paginated_api({
                code: "OK",
                items: [],
                pagination: { hasNext: false, hasPrev: false, limit: 0, page: 1, total: 0, totalPages: 0 },
            });
        }

        const data = await getUtilizadores({
            departamento_id: user.departamento_id,
            isAdmin,
            role: query.role,
        });

        return handler_success_paginated_api({
            code: "OK",
            items: data,
            pagination: {
                hasNext: false,
                hasPrev: false,
                limit: data.length,
                page: 1,
                total: data.length,
                totalPages: 1,
            },
        });
    }, {
        auth: true,
        query: t.Object({
            role: t.Optional(t.String()),
        }),
        response: {
            200: "utilizador_paginated"
        }
    })
    .put("/:id", async ({ params, body, user }) => {
        if (user.role !== "admin") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas administradores podem editar estes dados." });
        }

        try {
            const updated = await updateUtilizador(params.id, body as any);
            return handler_success_api({ code: "OK", data: updated, message: "Utilizador atualizado com sucesso" });
        } catch {
            return handler_error_api({ httpCode: "Internal Server Error", message: "Erro ao atualizar utilizador." });
        }
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        body: t.Object({
            role: t.Optional(t.Union([
                t.Literal("admin"),
                t.Literal("gestor"),
                t.Literal("responsavel"),
                t.Literal("executor"),
                t.Literal("estudante"),
                t.Literal("docente"),
            ])),
            departamento_id: t.Optional(t.Nullable(t.String())),
            telefone: t.Optional(t.String()),
        }),
        response: {
            200: "utilizador_success",
            403: "utilizador_error_api",
            500: "utilizador_error_api"
        }
    });
