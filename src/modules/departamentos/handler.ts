
import { db, departamentos } from "@/db";
import { eq } from "drizzle-orm";

export const departamentosHandler = {
    /** List all departments (admin sees all, others see only their own) */
    async list(userId: string, role: string, departamento_id: string | null) {
        if (role === "admin") {
            return await db.select().from(departamentos);
        }
        if (!departamento_id) return [];
        return await db
            .select()
            .from(departamentos)
            .where(eq(departamentos.id, departamento_id));
    },

    /** Get a single department by ID */
    async getById(id: string) {
        const result = await db
            .select()
            .from(departamentos)
            .where(eq(departamentos.id, id));
        return result[0] ?? null;
    },

    /** Create a new department (admin only) */
    async create(data: { nome: string; descricao?: string | null }) {
        const result = await db
            .insert(departamentos)
            .values({ nome: data.nome, descricao: data.descricao ?? null })
            .returning();
        return result[0];
    },

    /** Update a department (admin only) */
    async update(id: string, data: { nome?: string; descricao?: string | null }) {
        const result = await db
            .update(departamentos)
            .set({ ...data, updated_at: new Date() })
            .where(eq(departamentos.id, id))
            .returning();
        return result[0] ?? null;
    },

    /** Delete a department (admin only) */
    async remove(id: string) {
        const result = await db
            .delete(departamentos)
            .where(eq(departamentos.id, id))
            .returning();
        return result[0] ?? null;
    },
};
