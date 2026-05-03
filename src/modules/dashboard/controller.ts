import Elysia, { t } from "elysia";
import { getDashboardStats, getEventosRecentes, getTarefasRecentes } from "./repo";
import { authTruePlugin } from "../auth";
import { getAlertas } from "../alertas/repo";
import { dashboard_models } from "./model";
import { handler_success_api, handler_success_paginated_api, handler_error_api } from "@/lib/api/response";

export const dashboardController = new Elysia({ prefix: "/dashboard", tags: ["Dashboard"] })
    .use(authTruePlugin)
    .use(dashboard_models)
    .get("/", async ({ user }) => {
        const [stats, eventosRecentes, tarefasRecentes] = await Promise.all([
            getDashboardStats(user.id, user.role),
            getEventosRecentes(5, user.id, user.role),
            getTarefasRecentes(5, user.id, user.role),
        ]);

        return handler_success_api({
            code: "OK",
            data: {
                ...stats,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                eventosRecentes,
                tarefasRecentes,
            },
        });
    }, { auth: true })
    .get("/stats", async ({ user }) => {
        const stats = await getDashboardStats(user.id, user.role);
        return handler_success_api({ code: "OK", data: stats });
    }, { 
        auth: true,
        response: {
            200: "dashboard_stats_success"
        }
    })
    .get("/eventos-recentes", async ({ query, user }) => {
        const limit = query.limit ? parseInt(query.limit) : 5;
        const data = await getEventosRecentes(limit, user.id, user.role);
        return handler_success_paginated_api({
            code: "OK",
            items: data,
            pagination: {
                hasNext: false,
                hasPrev: false,
                limit,
                page: 1,
                total: data.length,
                totalPages: 1,
            },
        });
    }, {
        auth: true,
        query: t.Object({
            limit: t.Optional(t.String()),
        }),
    })
    .get("/tarefas-recentes", async ({ query, user }) => {
        const limit = query.limit ? parseInt(query.limit) : 5;
        const data = await getTarefasRecentes(limit, user.id, user.role);
        return handler_success_paginated_api({
            code: "OK",
            items: data,
            pagination: {
                hasNext: false,
                hasPrev: false,
                limit,
                page: 1,
                total: data.length,
                totalPages: 1,
            },
        });
    }, {
        auth: true,
        query: t.Object({
            limit: t.Optional(t.String()),
        }),
    })
    .get("/alertas-recentes", async ({ query, user }) => {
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
    });