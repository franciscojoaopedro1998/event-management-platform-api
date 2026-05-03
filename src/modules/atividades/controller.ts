import Elysia, { t } from "elysia";
import { getAtividades, getAtividadeById, createAtividade, updateAtividade, deleteAtividade } from "./repo";
import { authTruePlugin } from "../auth";
import { atividade_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";

export const atividadesController = new Elysia({ prefix: "/atividade", tags: ["Atividades"] })
    .use(authTruePlugin)
    .use(atividade_models)
    .get("/", async ({ query }) => {
        const data = await getAtividades(query as { evento_id?: string });

        if (!data) {
            return handler_error_api({
                httpCode: "Not Found",
                message: "Atividade nao encontrada"
            });
        }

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
        // auth: true,
        query: t.Object({
            evento_id: t.Optional(t.String()),
        }),
        response: {
            200: "atividade_paginated",
            404: "atividade_error_api",
        }
    })
    .get("/:id", async ({ params }) => {
        const atividade = await getAtividadeById(params.id);
        if (!atividade) return handler_error_api({ httpCode: "Not Found", message: "Atividade nao encontrada" });
        return handler_success_api({
            code: "OK",
            message: "Atividade encontrada com sucesso",
            data: atividade,
        });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "atividade_success",
            404: "atividade_error_api"
        }
    })
    .post("/", async ({ body, user }) => {
        if (user.role !== "gestor" && user.role !== "responsavel") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores e responsaveis podem criar atividades." });
        }

        const activityData = body as Parameters<typeof createAtividade>[0];
        const created = await createAtividade({
            ...activityData,
            responsavel_id: user.id,
            departamento_id: user.departamento_id,
        });
        return handler_success_api({ code: "Created", data: created, message: "Atividade criada com sucesso" });
    }, {
        auth: true,
        body: t.Object({
            nome: t.String(),
            descricao: t.Optional(t.String()),
            objetivo_especifico: t.Optional(t.String()),
            custo_estimado: t.Optional(t.String()),
            evento_id: t.String(),
            data: t.Optional(t.String()),
            hora_inicio: t.Optional(t.String()),
            hora_fim: t.Optional(t.String()),
        }),
        response: {
            201: "atividade_success",
            403: "atividade_error_api"
        }
    })
    .put("/:id", async ({ params, body, user }) => {
        const existing = await getAtividadeById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Atividade nao encontrada" });

        if (user.role !== "gestor" && user.role !== "responsavel") {
            return handler_error_api({ httpCode: "Forbidden", message: "Sem permissao para editar atividades." });
        }

        const updated = await updateAtividade(params.id, body as Parameters<typeof updateAtividade>[1]);
        return handler_success_api({ code: "OK", data: updated, message: "Atividade atualizada com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        body: t.Object({
            nome: t.Optional(t.String()),
            descricao: t.Optional(t.String()),
            objetivo_especifico: t.Optional(t.String()),
            custo_estimado: t.Optional(t.String()),
            evento_id: t.Optional(t.String()),
            responsavel_id: t.Optional(t.String()),
            data: t.Optional(t.String()),
            hora_inicio: t.Optional(t.String()),
            hora_fim: t.Optional(t.String()),
        }),
        response: {
            200: "atividade_success",
            403: "atividade_error_api",
            404: "atividade_error_api"
        }
    })
    .delete("/:id", async ({ params, user }) => {
        if (user.role !== "gestor" && user.role !== "responsavel" && user.role !== "admin") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores, responsaveis e administradores podem eliminar atividades." });
        }

        const existing = await getAtividadeById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Atividade nao encontrada" });

        if (user.role !== "admin" && (existing as any).evento_responsavel_id !== user.id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas o responsavel do evento ou o administrador podem eliminar esta atividade." });
        }

        const deleted = await deleteAtividade(params.id);
        return handler_success_api({ code: "OK", data: deleted, message: "Atividade eliminada com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "atividade_success",
            403: "atividade_error_api",
            404: "atividade_error_api"
        }
    });