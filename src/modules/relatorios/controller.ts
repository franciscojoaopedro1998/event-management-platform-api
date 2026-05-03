import Elysia from "elysia";
import { getRelatorioGeral, getRelatorioEvento, getRelatorioEventosUnificados } from "./repo";
import { authTruePlugin, getSessionFromCookie, type SessionUser } from "../auth";

async function checkAuth(request: Request): Promise<{ user: SessionUser | null; error?: string }> {
    const user = await getSessionFromCookie(request);
    if (!user) {
        return { user: null, error: "Nao autorizado. Faça login para continuar." };
    }
    return { user };
}

export const relatoriosController = new Elysia({ prefix: "/relatorio", tags: ["Relatorios"] })
    .use(authTruePlugin)
    .guard({ auth: true }, (auth) =>
        auth
            .get("/", async ({ set, request, user }) => {

                const permissao = user.role !== "gestor" && user.role !== "responsavel" && user.role !== "admin"
                if (permissao) {
                    set.status = 403;
                    return { error: "Sem permissao para visualizar relatorios." };
                }

                set.status = 200
                return getRelatorioGeral()
            }, {
                auth: true
            })
            .get("/evento/:id", async ({ set, params, user }) => {

                const permissao = user.role !== "gestor" && user.role !== "responsavel" && user.role !== "admin"

                if (permissao) {
                    set.status = 403;
                    return { error: "Sem permissao para visualizar relatorios." };
                }

                const relatorio = await getRelatorioEvento(params.id)
                if (!relatorio) {
                    set.status = 404
                    return { error: "Evento nao encontrado" }
                }
                set.status = 200
                return relatorio
            }, {
                auth: true
            })
            .get("/eventos-unificados", async ({ set, user }) => {

                const permissao = user.role !== "gestor" && user.role !== "responsavel" && user.role !== "admin"

                if (permissao) {
                    set.status = 403;
                    return { error: "Sem permissao para visualizar relatorios." };
                }

                set.status = 200
                return getRelatorioEventosUnificados()
            }, {
                auth: true
            })


    )
