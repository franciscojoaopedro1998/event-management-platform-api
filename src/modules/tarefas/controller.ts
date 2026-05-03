import Elysia, { t } from "elysia";
import { getTarefas, getTarefaById, createTarefa, updateTarefa, deleteTarefa, getUtilizadorById } from "./repo";
import { authTruePlugin } from "../auth";
import { tarefa_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";

export const tarefasController = new Elysia({ prefix: "/tarefa", tags: ["Tarefas"] })
    .use(authTruePlugin)
    .use(tarefa_models)
    .get("/", async ({ query, user }) => {
        const filters: { atividade_id?: string; executor_id?: string } = {};

        if (query.atividade_id) filters.atividade_id = query.atividade_id;

        if (user.role === "executor") {
            filters.executor_id = user.id;
        }

        const data = await getTarefas(filters);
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
            atividade_id: t.Optional(t.String()),
        }),
        response: {
            200: "tarefa_paginated"
        }
    })
    .get("/:id", async ({ params, user }) => {
        const tarefa = await getTarefaById(params.id);
        if (!tarefa) return handler_error_api({ httpCode: "Not Found", message: "Tarefa nao encontrada" });
        return handler_success_api({ code: "OK", data: tarefa });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "tarefa_success",
            404: "tarefa_error_api"
        }
    })
    .post("/", async ({ body, user }) => {
        if (user.role !== "gestor" && user.role !== "responsavel") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores e responsaveis podem criar tarefas." });
        }

        const executor = await getUtilizadorById(body.executor_id);
        if (!executor) return handler_error_api({ httpCode: "Not Found", message: "Executor nao encontrado" });

        if (!["executor", "gestor", "responsavel", "docente"].includes(executor.role)) {
            return handler_error_api({ httpCode: "Forbidden", message: "Executor nao tem permissao para executar tarefas" });
        }

        const created = await createTarefa({
            ...body,
            data_inicio: new Date(body.data_inicio),
            data_limite: new Date(body.data_limite),
            departamento_id: user.departamento_id,
        });
        return handler_success_api({ code: "Created", data: created, message: "Tarefa criada com sucesso" });
    }, {
        auth: true,
        body: t.Object({
            nome: t.String(),
            descricao: t.Optional(t.String()),
            valor: t.Optional(t.String()),
            data_inicio: t.String(),
            data_limite: t.String(),
            estado: t.Optional(t.Union([
                t.Literal("pendente"),
                t.Literal("em_execucao"),
                t.Literal("concluida"),
            ])),
            atividade_id: t.String(),
            executor_id: t.String(),
        }),
        response: {
            201: "tarefa_success",
            403: "tarefa_error_api",
            404: "tarefa_error_api"
        }
    })
    .put("/:id", async ({ params, body, user }) => {
        const existing = await getTarefaById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Tarefa nao encontrada" });

        const taskData = body as Parameters<typeof updateTarefa>[1];

        if (user.role === "executor") {
            if (existing.executor_id !== user.id) {
                return handler_error_api({ httpCode: "Forbidden", message: "Apenas o executor atribuido pode atualizar esta tarefa." });
            }
            if (taskData.estado) {
                const updated = await updateTarefa(params.id, { estado: taskData.estado });
                return handler_success_api({ code: "OK", data: updated, message: "Estado da tarefa atualizado" });
            }
            return handler_error_api({ httpCode: "Forbidden", message: "Executores apenas podem atualizar o estado da tarefa." });
        }

        if (user.role !== "gestor" && user.role !== "responsavel") {
            return handler_error_api({ httpCode: "Forbidden", message: "Sem permissao para editar tarefas." });
        }

        const updated = await updateTarefa(params.id, taskData);
        return handler_success_api({ code: "OK", data: updated, message: "Tarefa atualizada com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        body: t.Object({
            nome: t.Optional(t.String()),
            descricao: t.Optional(t.String()),
            valor: t.Optional(t.String()),
            data_inicio: t.Optional(t.String()),
            data_limite: t.Optional(t.String()),
            estado: t.Optional(t.Union([
                t.Literal("pendente"),
                t.Literal("em_execucao"),
                t.Literal("concluida"),
            ])),
            atividade_id: t.Optional(t.String()),
            executor_id: t.Optional(t.String()),
        }),
        response: {
            200: "tarefa_success",
            403: "tarefa_error_api",
            404: "tarefa_error_api"
        }
    })
    .patch("/:id", async ({ params, body, user }) => {
        const existing = await getTarefaById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Tarefa nao encontrada" });

        const taskData = body as Parameters<typeof updateTarefa>[1];

        if (user.role === "executor") {
            if (existing.executor_id !== user.id) {
                return handler_error_api({ httpCode: "Forbidden", message: "Apenas o executor atribuido pode atualizar esta tarefa." });
            }
            if (taskData.estado) {
                const updated = await updateTarefa(params.id, { estado: taskData.estado });
                return handler_success_api({ code: "OK", data: updated, message: "Estado da tarefa atualizado" });
            }
            return handler_error_api({ httpCode: "Forbidden", message: "Executores apenas podem atualizar o estado da tarefa." });
        }

        if (user.role !== "gestor" && user.role !== "responsavel") {
            return handler_error_api({ httpCode: "Forbidden", message: "Sem permissao para editar tarefas." });
        }

        const updated = await updateTarefa(params.id, taskData);
        return handler_success_api({ code: "OK", data: updated, message: "Tarefa atualizada com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        body: t.Object({
            estado: t.Optional(t.Union([
                t.Literal("pendente"),
                t.Literal("em_execucao"),
                t.Literal("concluida"),
            ])),
        }),
        response: {
            200: "tarefa_success",
            403: "tarefa_error_api",
            404: "tarefa_error_api"
        }
    })
    .delete("/:id", async ({ params, user }) => {
        if (user.role !== "gestor" && user.role !== "responsavel" && user.role !== "admin") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas gestores, responsaveis e administradores podem eliminar tarefas." });
        }

        const existing = await getTarefaById(params.id);
        if (!existing) return handler_error_api({ httpCode: "Not Found", message: "Tarefa nao encontrada" });

        if (user.role !== "admin" && (existing as any).evento_responsavel_id !== user.id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas o responsavel do evento ou o administrador podem eliminar esta tarefa." });
        }

        const deleted = await deleteTarefa(params.id);
        return handler_success_api({ code: "OK", data: deleted, message: "Tarefa eliminada com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "tarefa_success",
            403: "tarefa_error_api",
            404: "tarefa_error_api"
        }
    });
