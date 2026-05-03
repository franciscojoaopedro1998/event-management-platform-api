import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
    "admin",
    "gestor",
    "responsavel",
    "executor",
    "estudante",
    "docente",
]);

export const taskStatusEnum = pgEnum("task_status", [
    "pendente",
    "em_execucao",
    "concluida",
]);

export const alertTypeEnum = pgEnum("alert_type", [
    "email",
    "sms",
    "whatsapp",
]);
