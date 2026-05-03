
import Elysia from "elysia";
import { hasPermission, UserRole } from "../lib/types";
import { auth } from "../lib/auth";

export type SessionUser = {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    departamento_id: string | null;
};

export async function getSessionFromCookie(request: Request): Promise<SessionUser | null> {
    const cookieHeader = request.headers.get("cookie");
    if (!cookieHeader) return null;

    const cookies = Object.fromEntries(
        cookieHeader.split(";").map(c => {
            const [key, ...v] = c.trim().split("=");
            return [key, v.join("=")];
        })
    );

    const sessionToken = cookies["better-auth.session_token"];
    if (!sessionToken) return null;

    try {
        const decoded = JSON.parse(Buffer.from(sessionToken.split(".")[1], "base64").toString());
        if (decoded?.userId && decoded?.expires) {
            return {
                id: decoded.userId,
                name: decoded.name || "",
                email: decoded.email || "",
                role: (decoded.role as UserRole) || "estudante",
                departamento_id: decoded.departamento_id || null,
            };
        }
        return null;
    } catch {
        return null;
    }
}

export const authTruePlugin = new Elysia({ name: "authTruePlugin" }).macro({
    auth: {
        async resolve({ request, status }) {
            const session = await auth.api.getSession({
                headers: request.headers,
            });
            if (!session || !session.user) {
                return status(401, {
                    message: "Nao autorizado. Faça login para continuar.",
                    code: "NOT_LOGGED_IN",
                    timestamp: new Date().toISOString()
                })
            }

            return {
                user: session.user,
                session: session.session,
            };
        },
    },
});

export function requireAuth() {
    return async ({ request, set }: { request: Request; set: { status: number } }) => {
        const session = await getSessionFromCookie(request);
        if (!session) {
            set.status = 401;
            return { error: "Nao autorizado. Faça login para continuar." };
        }
        return session;
    };
}

export function requireRole(allowedRoles: UserRole[]) {
    return async ({ request, set }: { request: Request; set: { status: number } }) => {
        const session = await getSessionFromCookie(request);
        if (!session) {
            set.status = 401;
            return { error: "Nao autorizado. Faça login para continuar." };
        }
        if (!allowedRoles.includes(session.role)) {
            set.status = 403;
            return { error: "Sem permissao para executar esta accao." };
        }
        return session;
    };
}

export function requirePermission(permission: string) {
    return async ({ request, set }: { request: Request; set: { status: number } }) => {
        const session = await getSessionFromCookie(request);
        if (!session) {
            set.status = 401;
            return { error: "Nao autorizado. Faça login para continuar." };
        }
        if (!hasPermission(session.role, permission)) {
            set.status = 403;
            return { error: "Sem permissao para executar esta accao." };
        }
        return session;
    };
}
