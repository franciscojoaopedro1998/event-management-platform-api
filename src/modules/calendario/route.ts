import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Nao autorizado" }, { status: 401 });
  }

  const sql = getDb();

  // Get events with dates
  const eventos = await sql`
    SELECT id, nome, data_hora_final, datas_admissiveis, sala
    FROM evento
    WHERE data_hora_final IS NOT NULL
    ORDER BY data_hora_final ASC
  `;

  // Get tasks with dates
  const tarefas = await sql`
    SELECT t.id, t.nome, t.data_inicio, t.data_limite, t.estado, a.nome as atividade_nome, e.nome as evento_nome
    FROM tarefa t
    LEFT JOIN atividade a ON t.atividade_id = a.id
    LEFT JOIN evento e ON a.evento_id = e.id
    WHERE t.data_limite IS NOT NULL
    ORDER BY t.data_limite ASC
  `;

  return NextResponse.json({ eventos, tarefas });
}
