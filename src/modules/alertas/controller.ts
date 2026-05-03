import Elysia, { t } from "elysia";
import { getAlertas, getAlertaById, createAlerta, updateAlerta, deleteAlerta, markAlertaAsRead, getAlertasCount } from "./repo";
import { authTruePlugin } from "../auth";
import { alerta_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";

export const alertasController = new Elysia({ prefix: "/alerta", tags: ["Alertas"] })
    .use(authTruePlugin)
    .use(alerta_models)
    .get("/", async ({ query, user }) => {
        const filters: { utilizador_id?: string; lido?: boolean } = {};

        if (query.lido !== undefined) filters.lido = query.lido === "true";

        if (user.role !== "gestor") {
            filters.utilizador_id = user.id;
        }

        const data = await getAlertas(filters);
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
            lido: t.Optional(t.String()),
        }),
        response: {
            200: "alerta_paginated",
            404: "alerta_error_api"
        }
    })
    .get("/count/:unread", async ({ params }) => {
        const count = await getAlertasCount(params.unread === "true");
        return handler_success_api({ code: "OK", data: { count } });
    }, {
        auth: true,
        params: t.Object({ unread: t.String() }),
    })
    .get("/:id", async ({ params }) => {
        const alerta = await getAlertaById(params.id);
        if (!alerta) return handler_error_api({ httpCode: "Not Found", message: "Alerta nao encontrado" });
        return handler_success_api({ code: "OK", data: alerta });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "alerta_success",
            404: "alerta_error_api"
        }
    })
    .post("/", async ({ body, user }) => {
        if (user.role !== "gestor" && user.role !== "responsavel") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores e responsaveis podem criar alertas." });
        }

        const alertData = body as Parameters<typeof createAlerta>[0];
        const created = await createAlerta(alertData);
        return handler_success_api({ code: "Created", data: created, message: "Alerta criado com sucesso" });
    }, {
        auth: true,
        body: t.Object({
            tipo: t.Union([t.Literal("email"), t.Literal("sms"), t.Literal("whatsapp")]),
            mensagem: t.String(),
            data_envio: t.Optional(t.String()),
            tarefa_id: t.Optional(t.String()),
            utilizador_id: t.String(),
        }),
        response: {
            201: "alerta_success",
            403: "alerta_error_api"
        }
    })
    .put("/:id", async ({ params, body, user }) => {
        if (user.role !== "gestor") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores podem editar alertas." });
        }

        const existing = await getAlertaById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Alerta nao encontrado" });

        const updated = await updateAlerta(params.id, body as Parameters<typeof updateAlerta>[1]);
        return handler_success_api({ code: "OK", data: updated, message: "Alerta atualizado com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        body: t.Object({
            tipo: t.Optional(t.Union([t.Literal("email"), t.Literal("sms"), t.Literal("whatsapp")])),
            mensagem: t.Optional(t.String()),
            data_envio: t.Optional(t.String()),
            lido: t.Optional(t.Boolean()),
            tarefa_id: t.Optional(t.String()),
            utilizador_id: t.Optional(t.String()),
        }),
        response: {
            200: "alerta_success",
            403: "alerta_error_api",
            404: "alerta_error_api"
        }
    })
    .patch("/:id/ler", async ({ params, user }) => {
        const existing = await getAlertaById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Alerta nao encontrado" });

        if (user.role !== "gestor" && existing.utilizador_id !== user.id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas pode marcar como lido os seus proprios alertas." });
        }

        const updated = await markAlertaAsRead(params.id);
        return handler_success_api({ code: "OK", data: updated, message: "Alerta marcado como lido" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "alerta_success",
            403: "alerta_error_api",
            404: "alerta_error_api"
        }
    })
    .delete("/:id", async ({ params, user }) => {
        if (user.role !== "gestor") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores podem eliminar alertas." });
        }

        const existing = await getAlertaById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Alerta nao encontrado" });

        const deleted = await deleteAlerta(params.id);
        return handler_success_api({ code: "OK", data: deleted, message: "Alerta eliminado com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "alerta_success",
            403: "alerta_error_api",
            404: "alerta_error_api"
        }
    });
