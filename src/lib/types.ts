/** Role-based access control types */
export type UserRole = "admin" | "gestor" | "responsavel" | "executor" | "estudante" | "docente";
export type TaskStatus = "pendente" | "em_execucao" | "concluida";
export type AlertType = "email" | "sms" | "whatsapp";

/** Database entity interfaces */
export interface Utilizador {
  id: string;
  nome: string;
  email: string;
  password_hash?: string;
  telefone: string | null;
  role: UserRole;
  departamento_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Evento {
  id: string;
  nome: string;
  descricao: string | null;
  objetivo: string | null;
  custo_estimado: number;
  custo_real: number;
  metas: string | null;
  datas_admissiveis: string[];
  data_hora_final: string | null;
  sala: string | null;
  responsavel_id: string | null;
  departamento_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Atividade {
  id: string;
  nome: string;
  descricao: string | null;
  objetivo_especifico: string | null;
  custo_estimado: number;
  evento_id: string;
  responsavel_id: string | null;
  departamento_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Tarefa {
  id: string;
  nome: string;
  descricao: string | null;
  valor: number;
  data_inicio: string | null;
  data_limite: string | null;
  estado: TaskStatus;
  atividade_id: string;
  executor_id: string | null;
  departamento_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Inscricao {
  id: string;
  evento_id: string;
  utilizador_id: string;
  disponibilidade_datas: string[];
  comentario: string | null;
  created_at: string;
}

export interface Alerta {
  id: string;
  tipo: AlertType;
  mensagem: string;
  data_envio: string | null;
  lido: boolean;
  tarefa_id: string | null;
  utilizador_id: string | null;
  created_at: string;
}

/** Session user (safe to expose to client) */
export interface SessionUser {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  email: string;
  emailVerified: boolean;
  name: string;
  image?: string | null | undefined;
  telefone: string;
  role: UserRole;
  departamento_id: string | null;
}

/** Permission map per role */
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: [
    "manage_departamentos",
    "create_gestores",
    "create_responsaveis",
    "create_executores",
    "view_dashboard",
    "manage_events",
    "manage_activities",
    "manage_tasks",
    "manage_users",
    "view_reports",
    "view_calendar",
    "view_alerts",
    "manage_inscricoes",
  ],
  gestor: [
    "view_dashboard",
    "create_responsaveis",
    "manage_events",
    "manage_activities",
    "manage_tasks",
    "view_reports",
    "view_calendar",
    "view_alerts",
    "manage_inscricoes",
  ],
  responsavel: [
    "view_dashboard",
    "create_executores",
    "manage_events",
    "manage_activities",
    "manage_tasks",
    "view_reports",
    "view_calendar",
    "view_alerts",
    "manage_inscricoes",
  ],
  executor: [
    "view_dashboard",
    "view_events",
    "view_activities",
    "update_tasks",
    "view_calendar",
    "view_alerts",
  ],
  estudante: [
    "view_dashboard",
    "view_events",
    "manage_inscricoes",
  ],
  docente: [
    "view_dashboard",
    "view_events",
    "view_activities",
    "view_calendar",
    "view_alerts",
    "view_reports",
  ],
};

/** Check if a role has a specific permission */
export function hasPermission(role: UserRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
