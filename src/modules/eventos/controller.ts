import Elysia, { t } from "elysia";
import { getEventos, getEventoById, createEvento, updateEvento, deleteEvento, getDepartamentos } from "./repo";
import { authTruePlugin, getSessionFromCookie } from "../auth";
import { evento_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";

const canManageEvents = (role: string) =>
    ["admin", "gestor", "responsavel"].includes(role);

export const eventosController = new Elysia({ prefix: "/evento", tags: ["Eventos"] })
    .use(authTruePlugin)
    .use(evento_models)
    /** Public listing — no auth needed */
    .get("/", async ({ request }) => {
        const user = await getSessionFromCookie(request);
        const data = user && user.role === "estudante"
            ? await getEventos({ utilizador_id: user.id })
            : await getEventos();


        if (!data) return handler_error_api({ httpCode: "Not Found", message: "Evento nao encontrado." });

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
        response: {
            200: "evento_paginated",
            404: "evento_error_api"
        }
    })
    .get("/departamentos", async () => {
        const data = await getDepartamentos();
        return handler_success_api({ code: "OK", data });
    })
    .get("/:id", async ({ params, user }) => {
        const isAdmin = user.role === "admin";
        const evento = await getEventoById(params.id);
        if (!evento) return handler_error_api({ httpCode: "Not Found", message: "Evento nao encontrado" });

        if (!isAdmin && evento.departamento_id && evento.departamento_id !== user.departamento_id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Sem permissao para ver este evento." });
        }
        return handler_success_api({ code: "OK", data: evento });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "evento_success",
            403: "evento_error_api",
            404: "evento_error_api"
        }
    })
    .post("/", async ({ body, user }) => {
        if (!canManageEvents(user.role)) {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores e responsaveis podem criar eventos." });
        }
        const created = await createEvento({
            ...body,
            responsavel_id: user.id,
            departamento_id: (user as any).departamento_id ?? null,
            cronogramas: body.cronogramas,
        });
        return handler_success_api({ code: "Created", data: created, message: "Evento criado com sucesso" });
    }, {
        auth: true,
        body: t.Object({
            nome: t.String(),
            descricao: t.Optional(t.String()),
            objetivo: t.Optional(t.String()),
            custo_estimado: t.Optional(t.String()),
            custo_real: t.Optional(t.String()),
            metas: t.Optional(t.String()),
            cronogramas: t.Array(
                t.Object({
                    data: t.String(),
                    hora_inicio: t.String(),
                    hora_fim: t.String(),
                    sala: t.String(),
                })
            ),
        }),
        response: {
            201: "evento_success",
            403: "evento_error_api"
        }
    })
    .put("/:id", async ({ params, body, user }) => {
        const existing = await getEventoById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Evento nao encontrado" });

        if (!canManageEvents(user.role)) {
            return handler_error_api({ httpCode: "Forbidden", message: "Sem permissao para editar eventos." });
        }
        if (user.role !== "admin" && existing.departamento_id !== user.departamento_id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Nao pode editar eventos de outro departamento." });
        }

        const updated = await updateEvento(params.id, body as Parameters<typeof updateEvento>[1]);
        return handler_success_api({ code: "OK", data: updated, message: "Evento atualizado com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        body: t.Object({
            nome: t.Optional(t.String()),
            descricao: t.Optional(t.String()),
            objetivo: t.Optional(t.String()),
            custo_estimado: t.Optional(t.String()),
            custo_real: t.Optional(t.String()),
            metas: t.Optional(t.String()),
            cronogramas: t.Optional(
                t.Array(
                    t.Object({
                        data: t.String(),
                        hora_inicio: t.String(),
                        hora_fim: t.String(),
                        sala: t.String(),
                    })
                )
            ),
        }),
        response: {
            200: "evento_success",
            403: "evento_error_api",
            404: "evento_error_api"
        }
    })
    .delete("/:id", async ({ params, user }) => {
        if (!canManageEvents(user.role)) {
            return handler_error_api({ httpCode: "Forbidden", message: "Sem permissao para eliminar eventos." });
        }
        const existing = await getEventoById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Evento nao encontrado" });

        if (user.role !== "admin" && existing.responsavel_id !== user.id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas o responsavel do evento ou o administrador podem elimina-lo." });
        }

        const deleted = await deleteEvento(params.id);
        return handler_success_api({ code: "OK", data: deleted, message: "Evento eliminado com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "evento_success",
            403: "evento_error_api",
            404: "evento_error_api"
        }
    });
