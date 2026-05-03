import Elysia, { t } from "elysia";
import { getInscricoes, getInscricaoById, createInscricao, deleteInscricao } from "./repo";
import { authTruePlugin } from "../auth";
import { inscricao_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";
import { eq } from "drizzle-orm";
import { db, inscricoes } from "@/db";

export const inscricoesController = new Elysia({ prefix: "/inscricao", tags: ["Inscricoes"] })
    .use(authTruePlugin)
    .use(inscricao_models)
    .get("/", async ({ query, user }) => {
        const filters: { evento_id?: string; utilizador_id?: string } = {};

        if (query.evento_id) filters.evento_id = query.evento_id;

        if (user.role === "estudante" || user.role === "docente") {
            filters.utilizador_id = user.id;
        }

        if (user.role === "gestor" && query.utilizador_id) {
            filters.utilizador_id = query.utilizador_id;
        }

        const data = await getInscricoes(filters);

        if (!data) return handler_error_api({ httpCode: "Not Found", message: "Inscricao nao encontrada." });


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
            evento_id: t.Optional(t.String()),
            utilizador_id: t.Optional(t.String()),
        }),
        response: {
            200: "inscricao_paginated",
            404: "inscricao_error_api"
        }
    })
    .get("/:id", async ({ params }) => {
        const inscricao = await getInscricaoById(params.id);
        if (!inscricao) return handler_error_api({ httpCode: "Not Found", message: "Inscricao nao encontrada" });
        return handler_success_api({ code: "OK", data: inscricao });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "inscricao_success",
            404: "inscricao_error_api"
        }
    })
    .post("/", async ({ body, user }) => {
        if (!["estudante", "docente", "gestor"].includes(user.role)) {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas estudantes, docentes e gestores podem fazer inscricoes." });
        }

        const inscData = body as Parameters<typeof createInscricao>[0];

        const existing = await db.query.inscricoes.findFirst({
            where: eq(inscricoes.utilizador_id, user.id),
        });

        if (existing) {
            return handler_error_api({ httpCode: "Conflict", message: "Ja esta inscrito neste evento." });
        }

        const utilizadorId = (user.role === "estudante" || user.role === "docente")
            ? user.id
            : inscData.utilizador_id;

        const created = await createInscricao({ ...inscData, utilizador_id: utilizadorId });
        return handler_success_api({ code: "Created", data: created, message: "Inscricao criada com sucesso" });
    }, {
        auth: true,
        body: t.Object({
            evento_id: t.String(),
            utilizador_id: t.Optional(t.String()),
            disponibilidade_datas: t.Optional(t.Array(t.Unknown())),
            comentario: t.Optional(t.String()),
        }),
        response: {
            201: "inscricao_success",
            403: "inscricao_error_api",
            409: "inscricao_error_api"
        }
    })
    .delete("/:id", async ({ params, user }) => {
        const existing = await getInscricaoById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Inscricao nao encontrada" });

        if (user.role !== "gestor" && existing.utilizador_id !== user.id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas pode cancelar as suas proprias inscricoes." });
        }

        const deleted = await deleteInscricao(params.id);
        return handler_success_api({ code: "OK", data: deleted, message: "Inscricao cancelada com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "inscricao_success",
            403: "inscricao_error_api",
            404: "inscricao_error_api"
        }
    });
