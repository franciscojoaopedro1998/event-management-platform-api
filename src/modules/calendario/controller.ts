import Elysia from "elysia";
import { getCalendarioItems, getCalendarioEventos, getCalendarioTarefas } from "./repo";
import { authTruePlugin, getSessionFromCookie, type SessionUser } from "../auth";


export const calendarioController = new Elysia({ prefix: "/calendario", tags: ["Calendario"] })

    .use(authTruePlugin)
    .guard({ auth: true }, (auth) =>

        auth
            .get("/", async ({ set, query, user }) => {
                const isAdmin = user.role === "admin" || user.role === "gestor";
                set.status = 200
                return getCalendarioItems({
                    ...(query as any),
                    departamento_id: user.departamento_id,
                    isAdmin
                })
            }, {
                auth: true
            })
            .get("/eventos", async ({ set, user }) => {
                const isAdmin = user.role === "admin" || user.role === "gestor";
                set.status = 200
                return getCalendarioEventos({
                    departamento_id: user.departamento_id,
                    isAdmin
                })
            }, {
                auth: true
            })
            .get("/tarefas", async ({ set, user }) => {
                const isAdmin = user.role === "admin" || user.role === "gestor";
                set.status = 200
                return getCalendarioTarefas({
                    departamento_id: user.departamento_id,
                    isAdmin
                })
            }, {
                auth: true
            })
    )
