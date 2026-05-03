import Elysia, { t } from "elysia";
import { authTruePlugin } from "../auth";
import { departamentosHandler } from "./handler";
import { departamento_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";

export const departamentosController = new Elysia({ prefix: "/departamentos", tags: ["Departamentos"] })
    .use(authTruePlugin)
    .use(departamento_models)
    /** GET /api/departamentos - list departments based on role */
    .get("/", async ({ user }) => {
        const role = (user as any).role ?? "estudante";
        const departamento_id = (user as any).departamento_id ?? null;
        const data = await departamentosHandler.list(user.id, role, departamento_id);
        if (!data) return handler_error_api({ httpCode: "Not Found", message: "Departamento nao encontrado." });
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
        response: {
            200: "departamento_paginated",
            404: "departamento_error_api"
        }
    })

    /** GET /api/departamentos/:id - get single department */
    .get("/:id", async ({ params, user }) => {
        const role = (user as any).role ?? "estudante";
        const departamento_id = (user as any).departamento_id ?? null;

        if (role !== "admin" && departamento_id !== params.id) {
            return handler_error_api({ httpCode: "Forbidden", message: "Sem permissao para ver este departamento." });
        }

        const dep = await departamentosHandler.getById(params.id);
        if (!dep) return handler_error_api({ httpCode: "Not Found", message: "Departamento nao encontrado." });

        return handler_success_api({ code: "OK", data: dep });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "departamento_success",
            403: "departamento_error_api",
            404: "departamento_error_api"
        }
    })

    /** POST /api/departamentos - create department (admin only) */
    .post("/", async ({ user, body }) => {
        if ((user as any).role !== "admin") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas administradores podem criar departamentos." });
        }
        const created = await departamentosHandler.create(body);
        return handler_success_api({ code: "Created", data: created, message: "Departamento criado com sucesso" });
    }, {
        auth: true,
        body: t.Object({
            nome: t.String({ minLength: 1 }),
            descricao: t.Optional(t.Nullable(t.String())),
        }),
        response: {
            201: "departamento_success",
            403: "departamento_error_api"
        }
    })

    /** PUT /api/departamentos/:id - update department (admin only) */
    .put("/:id", async ({ user, params, body }) => {
        if ((user as any).role !== "admin") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas administradores podem editar departamentos." });
        }
        const updated = await departamentosHandler.update(params.id, body);
        if (!updated) return handler_error_api({ httpCode: "Not Found", message: "Departamento nao encontrado." });
        return handler_success_api({ code: "OK", data: updated, message: "Departamento atualizado com sucesso" });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        body: t.Object({
            nome: t.Optional(t.String()),
            descricao: t.Optional(t.Nullable(t.String())),
        }),
        response: {
            200: "departamento_success",
            403: "departamento_error_api",
            404: "departamento_error_api"
        }
    })

    /** DELETE /api/departamentos/:id - delete department (admin only) */
    .delete("/:id", async ({ user, params }) => {
        if ((user as any).role !== "admin") {
            return handler_error_api({ httpCode: "Forbidden", message: "Apenas administradores podem remover departamentos." });
        }
        const removed = await departamentosHandler.remove(params.id);
        if (!removed) return handler_error_api({ httpCode: "Not Found", message: "Departamento nao encontrado." });
        return handler_success_api({ code: "OK", data: removed, message: "Departamento removido com sucesso." });
    }, {
        auth: true,
        params: t.Object({ id: t.String() }),
        response: {
            200: "departamento_success",
            403: "departamento_error_api",
            404: "departamento_error_api"
        }
    });
