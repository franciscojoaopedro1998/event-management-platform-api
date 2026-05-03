import { db } from "@/db/client";
import { utilizadores } from "@/db/schemas/auth/utilizador";
import { eq, desc } from "drizzle-orm";

export async function getUtilizadores(filters?: {
    departamento_id?: string | null; isAdmin?: boolean,
    role?: string
}) {
    let query = db.select({
        id: utilizadores.id,
        name: utilizadores.name,
        email: utilizadores.email,
        role: utilizadores.role,
        telefone: utilizadores.telefone,
        departamento_id: utilizadores.departamento_id,
        createdAt: utilizadores.createdAt,
    }).from(utilizadores);

    const conditions = [];

    if (filters?.departamento_id && !filters?.isAdmin) {
        conditions.push(eq(utilizadores.departamento_id, filters.departamento_id));
    }

    if (filters?.role) {
        conditions.push(eq(utilizadores.role, filters.role as any));
    }

    if (conditions.length > 0) {
        const { and } = await import("drizzle-orm");
        query = query.where(and(...conditions)) as typeof query;
    }

    return await query.orderBy(desc(utilizadores.createdAt));
}

export async function updateUtilizador(id: string, data: Partial<{
    role: "admin" | "gestor" | "responsavel" | "executor" | "estudante" | "docente";
    departamento_id: string | null;
    telefone: string;
}>) {
    const result = await db.update(utilizadores)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(utilizadores.id, id))
        .returning({
            id: utilizadores.id,
            name: utilizadores.name,
            email: utilizadores.email,
            role: utilizadores.role,
            departamento_id: utilizadores.departamento_id,
        });
    return result[0];
}
