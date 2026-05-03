import { db } from "@/db/client";
import { inscricoes } from "@/db/schemas/inscricao";
import { eventos } from "@/db/schemas/evento";
import { utilizadores } from "@/db/schemas/auth/utilizador";
import { eq, desc } from "drizzle-orm";

export async function getInscricoes(filters?: { evento_id?: string; utilizador_id?: string }) {
    let query = db.select({
        id: inscricoes.id,
        evento_id: inscricoes.evento_id,
        utilizador_id: inscricoes.utilizador_id,
        disponibilidade_datas: inscricoes.disponibilidade_datas,
        comentario: inscricoes.comentario,
        created_at: inscricoes.created_at,
        utilizador_nome: utilizadores.name,
        utilizador_email: utilizadores.email,
        evento_nome: eventos.nome,
    })
        .from(inscricoes)
        .leftJoin(utilizadores, eq(inscricoes.utilizador_id, utilizadores.id))
        .leftJoin(eventos, eq(inscricoes.evento_id, eventos.id));

    if (filters?.evento_id) {
        query = query.where(eq(inscricoes.evento_id, filters.evento_id)) as typeof query;
    }
    if (filters?.utilizador_id) {
        query = query.where(eq(inscricoes.utilizador_id, filters.utilizador_id)) as typeof query;
    }

    return query.orderBy(desc(inscricoes.created_at));
}

export async function getInscricaoById(id: string) {
    const result = await db.select({
        id: inscricoes.id,
        evento_id: inscricoes.evento_id,
        utilizador_id: inscricoes.utilizador_id,
        disponibilidade_datas: inscricoes.disponibilidade_datas,
        comentario: inscricoes.comentario,
        created_at: inscricoes.created_at,
        utilizador_nome: utilizadores.name,
        utilizador_email: utilizadores.email,
        evento_nome: eventos.nome,
    })
        .from(inscricoes)
        .leftJoin(utilizadores, eq(inscricoes.utilizador_id, utilizadores.id))
        .leftJoin(eventos, eq(inscricoes.evento_id, eventos.id))
        .where(eq(inscricoes.id, id));
    return result[0] || null;
}

export async function createInscricao(data: {
    evento_id: string;
    utilizador_id: string;
    disponibilidade_datas?: unknown[];
    comentario?: string;
}) {
    const result = await db.insert(inscricoes).values({
        evento_id: data.evento_id,
        utilizador_id: data.utilizador_id,
        disponibilidade_datas: data.disponibilidade_datas || [],
        comentario: data.comentario,
    }).returning();
    return result[0];
}

export async function deleteInscricao(id: string) {
    const result = await db.delete(inscricoes).where(eq(inscricoes.id, id)).returning();
    return result[0];
}
