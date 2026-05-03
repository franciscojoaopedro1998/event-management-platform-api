import Elysia from "elysia";
import { departamentosController } from "../modules/departamentos/controller";
import { atividadesController } from "../modules/atividades/controller";
import { alertasController } from "../modules/alertas/controller";
import { eventosController } from "../modules/eventos/controller";
import { tarefasController
 } from "../modules/tarefas/controller";
import { relatoriosController } from "../modules/relatorios/controller";
import { inscricoesController } from "../modules/inscricoes/controller";
import { calendarioController } from "../modules/calendario/controller";
import { dashboardController } from "../modules/dashboard/controller";
import { utilizadoresController } from "../modules/utilizadores/controller";
import { resetController } from "../modules/auth/reset-controller";

export const routes = new Elysia()
    .use(departamentosController)
    .use(atividadesController)
    .use(alertasController)
    .use(eventosController)
    .use(tarefasController)
    .use(inscricoesController)
    .use(relatoriosController)
    .use(calendarioController)
    .use(dashboardController)
    .use(utilizadoresController)
    .use(resetController);
