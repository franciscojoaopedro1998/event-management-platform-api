import { cron } from '@elysiajs/cron';

import { eq, and, gte, lte, isNull, or } from "drizzle-orm";
import { sendNotification } from "./services/notification-service";
import { alertas, atividades, db, eventos, tarefas, utilizadores } from '../db';

export const taskCron = cron({
    name: 'task-monitor',
    pattern: '0 * * * *', // Every hour
    async run() {
        console.log('[Cron] Checking for tasks due today or expiring...');

        const now = new Date();
        const startOfDay = new Date(now.setHours(0, 0, 0, 0));
        const endOfTomorrow = new Date(now.setHours(47, 59, 59, 999)); // End of tomorrow

        // Buscar tarefas pendentes ou em execução que vencem hoje ou amanhã
        const expiringTasks = await db.select({
            id: tarefas.id,
            nome: tarefas.nome,
            data_limite: tarefas.data_limite,
            executor_id: tarefas.executor_id,
            executor_nome: utilizadores.name,
            executor_email: utilizadores.email,
            executor_telefone: utilizadores.telefone,
            responsavel_id: eventos.responsavel_id,
        })
            .from(tarefas)
            .leftJoin(atividades, eq(tarefas.atividade_id, atividades.id))
            .leftJoin(eventos, eq(atividades.evento_id, eventos.id))
            .leftJoin(utilizadores, eq(tarefas.executor_id, utilizadores.id))
            .where(and(
                or(eq(tarefas.estado, 'pendente'), eq(tarefas.estado, 'em_execucao')),
                gte(tarefas.data_limite, startOfDay),
                lte(tarefas.data_limite, endOfTomorrow)
            ));

        for (const tarefa of expiringTasks) {
            const message = `A tarefa "${tarefa.nome}" está próxima do prazo (${tarefa.data_limite?.toLocaleDateString()}). Por favor, verifique o estado.`;

            // Verificar se já notificamos nas últimas 24 horas
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            
            // Notificar o executor
            if (tarefa.executor_id) {
                const existingAlert = await db.select()
                    .from(alertas)
                    .where(and(
                        eq(alertas.tarefa_id, tarefa.id),
                        eq(alertas.utilizador_id, tarefa.executor_id),
                        gte(alertas.created_at, oneDayAgo)
                    ))
                    .limit(1);

                if (existingAlert.length === 0) {
                    await sendNotification({
                        userId: tarefa.executor_id,
                        type: "email",
                        message,
                        tarefaId: tarefa.id,
                        userEmail: tarefa.executor_email || undefined,
                    });

                    await sendNotification({
                        userId: tarefa.executor_id,
                        type: "whatsapp",
                        message,
                        tarefaId: tarefa.id,
                        userPhone: tarefa.executor_telefone || undefined,
                    });
                    
                    await sendNotification({
                        userId: tarefa.executor_id,
                        type: "sms",
                        message,
                        tarefaId: tarefa.id,
                        userPhone: tarefa.executor_telefone || undefined,
                    });
                }
            }

            // Notificar o responsável do evento/atividade
            if (tarefa.responsavel_id) {
                const existingRespAlert = await db.select()
                    .from(alertas)
                    .where(and(
                        eq(alertas.tarefa_id, tarefa.id),
                        eq(alertas.utilizador_id, tarefa.responsavel_id),
                        gte(alertas.created_at, oneDayAgo)
                    ))
                    .limit(1);

                if (existingRespAlert.length === 0) {
                    await sendNotification({
                        userId: tarefa.responsavel_id,
                        type: "email",
                        message: `Lembrete: O executor atribuído à tarefa "${tarefa.nome}" foi notificado sobre o prazo.`,
                        tarefaId: tarefa.id,
                    });
                }
            }
        }
    }
});
