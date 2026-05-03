import { alertas, db } from "../../db";

export type NotificationType = "email" | "sms" | "whatsapp";

interface SendNotificationParams {
    userId: string;
    type: NotificationType;
    message: string;
    tarefaId?: string;
    userEmail?: string;
    userPhone?: string;
}

export async function sendNotification({
    userId,
    type,
    message,
    tarefaId,
    userEmail,
    userPhone
}: SendNotificationParams) {
    console.log(`[Notification Service] Sending ${type} to user ${userId}...`);
    console.log(`[Message]: ${message}`);

    let status: "enviado" | "falha" = "enviado";

    try {
        switch (type) {
            case "email":
                if (!userEmail) throw new Error("Email não fornecido");
                console.log(`[EMAIL SENT TO ${userEmail}]`);
                break;
            case "sms":
                if (!userPhone) throw new Error("Telefone não fornecido");
                console.log(`[SMS SENT TO ${userPhone}]`);
                break;
            case "whatsapp":
                if (!userPhone) throw new Error("Telefone não fornecido");
                console.log(`[WHATSAPP SENT TO ${userPhone}]`);
                break;
        }
    } catch (error: any) {
        console.error(`[Notification Service] Error sending ${type}:`, error.message);
        status = "falha";
    }

    // Registrar no banco de dados
    await db.insert(alertas).values({
        utilizador_id: userId,
        tarefa_id: tarefaId,
        tipo: type,
        mensagem: message,
        status: status,
        data_envio: new Date(),
    });

    return status === "enviado";
}
