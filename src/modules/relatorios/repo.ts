import { db } from "@/db/client";
import { eventos } from "@/db/schemas/evento";
import { tarefas } from "@/db/schemas/tarefa";
import { atividades } from "@/db/schemas/atividade";
import { inscricoes } from "@/db/schemas/inscricao";
import { utilizadores } from "@/db/schemas/auth/utilizador";
import { eq, inArray, sql } from "drizzle-orm";

export async function getRelatorioGeral() {
    const totalEventos = await db.select({ count: sql`count(*)` }).from(eventos);
    const totalTarefas = await db.select({ count: sql`count(*)` }).from(tarefas);
    const tarefasConcluidas = await db.select({ count: sql`count(*)` }).from(tarefas).where(eq(tarefas.estado, "concluida"));
    const totalInscricoes = await db.select({ count: sql`count(*)` }).from(inscricoes);
    const totalUtilizadores = await db.select({ count: sql`count(*)` }).from(utilizadores);

    const custos = await db.select({
        custo_estimado: eventos.custo_estimado,
        custo_real: eventos.custo_real,
    }).from(eventos);

    const custoTotalEstimado = custos.reduce((sum, e) => sum + (parseFloat(e.custo_estimado || "0") || 0), 0);
    const custoTotalReal = custos.reduce((sum, e) => sum + (parseFloat(e.custo_real || "0") || 0), 0);

    return {
        totalEventos: Number(totalEventos[0]?.count || 0),
        totalTarefas: Number(totalTarefas[0]?.count || 0),
        tarefasConcluidas: Number(tarefasConcluidas[0]?.count || 0),
        tarefasPendentes: Number(totalTarefas[0]?.count || 0) - Number(tarefasConcluidas[0]?.count || 0),
        totalInscricoes: Number(totalInscricoes[0]?.count || 0),
        totalUtilizadores: Number(totalUtilizadores[0]?.count || 0),
        custoTotalEstimado,
        custoTotalReal,
    };
}

export async function getRelatorioEvento(eventoId: string) {
    const eventoData = await db.select().from(eventos).where(eq(eventos.id, eventoId));
    if (eventoData.length === 0) return null;

    const evento = eventoData[0];
    const atividadesData = await db.select().from(atividades).where(eq(atividades.evento_id, eventoId));
    const inscricoesData = await db.select().from(inscricoes).where(eq(inscricoes.evento_id, eventoId));

    const atividadesIds = atividadesData.map(a => a.id);
    let tarefasData: any[] = [];
    if (atividadesIds.length > 0) {
        tarefasData = await db.select().from(tarefas).where(inArray(tarefas.atividade_id, atividadesIds));
    }

    const tarefasPendentes = tarefasData.filter(t => t.estado === "pendente").length;
    const tarefasEmExecucao = tarefasData.filter(t => t.estado === "em_execucao").length;
    const tarefasConcluidas = tarefasData.filter(t => t.estado === "concluida").length;

    return {
        evento,
        atividades: atividadesData,
        tarefas: tarefasData,
        inscricoes: inscricoesData,
        resumo: {
            totalAtividades: atividadesData.length,
            totalTarefas: tarefasData.length,
            tarefasPendentes,
            tarefasEmExecucao,
            tarefasConcluidas,
            totalInscricoes: inscricoesData.length,
            custoEstimadoEvento: parseFloat(evento.custo_estimado || "0") || 0,
            custoRealEvento: parseFloat(evento.custo_real || "0") || 0,
        },
    };
}

export async function getRelatorioEventosUnificados() {
    // 1. Busca todos os eventos uma única vez
    const allEventos = await db.select().from(eventos);

    if (allEventos.length === 0) return [];

    const eventoIds = allEventos.map((e) => e.id);

    // 2. Busca paralela de todos os dados de uma vez (sem N+1 queries)
    const [todasAtividades, todasInscricoes] = await Promise.all([
        db.select().from(atividades).where(inArray(atividades.evento_id, eventoIds)),
        db.select().from(inscricoes).where(inArray(inscricoes.evento_id, eventoIds)),
    ]);

    const atividadeIds = todasAtividades.map((a) => a.id);

    const todasTarefas =
        atividadeIds.length > 0
            ? await db.select().from(tarefas).where(inArray(tarefas.atividade_id, atividadeIds))
            : [];

    // 3. Agrupa os dados por evento/atividade usando Map para O(1) lookup
    const atividadesPorEvento = groupBy(todasAtividades, (a) => a.evento_id ?? "");
    const inscricoesPorEvento = groupBy(todasInscricoes, (i) => i.evento_id ?? "");
    const tarefasPorAtividade = groupBy(todasTarefas, (t) => t.atividade_id ?? "");

    // 4. Monta o relatório sem queries adicionais
    return allEventos.map((evento) => {
        const atividadesDoEvento = atividadesPorEvento.get(evento.id) ?? [];
        const inscricoesDoEvento = inscricoesPorEvento.get(evento.id) ?? [];
        const tarefasDoEvento = atividadesDoEvento.flatMap(
            (a) => tarefasPorAtividade.get(a.id) ?? []
        );

        return {
            ...evento,
            atividades: atividadesDoEvento,
            tarefas: tarefasDoEvento,
            inscricoes: inscricoesDoEvento,
            resumo: {
                totalAtividades: atividadesDoEvento.length,
                totalTarefas: tarefasDoEvento.length,
                totalInscricoes: inscricoesDoEvento.length,
                custoEstimado: parseFloat(evento.custo_estimado || "0") || 0,
                custoReal: parseFloat(evento.custo_real || "0") || 0,
            },
        };
    });
}

// Utilitário: agrupa array em Map por chave
function groupBy<T>(arr: T[], keyFn: (item: T) => number | string): Map<number | string, T[]> {
    return arr.reduce((map, item) => {
        const key = keyFn(item);
        const group = map.get(key) ?? [];
        group.push(item);
        map.set(key, group);
        return map;
    }, new Map<number | string, T[]>());
}