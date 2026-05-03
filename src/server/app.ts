import { Elysia } from "elysia"
import { openapi, fromTypes } from "@elysiajs/openapi"
import { cors } from '@elysiajs/cors'

import { OpenAPI } from "../lib/openAPI";
import { betterAuth } from "../lib/better-auth";
import { routes } from "./routes";
import { taskCron } from "../modules/cron";


const app = new Elysia({ prefix: '/api' })
    .use(
        openapi({
            references: fromTypes(),
            documentation: {
                components: await OpenAPI.components,
                paths: await OpenAPI.getPaths(),
                info: {
                    title: "API SISTEMA DE EVENTO EXTACURRICULAR",
                    version: "1.0.0",
                    description: "SISTEMA DE EVENTO EXTACURRICULAR",
                }
            },

        })
    )
    .use(cors({
        origin: [process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
            'http://localhost:3003',
            "https://event-management-platform-phi-two.vercel.app",
            "https://event.yennda.ao",
            "https://www.event.yennda.ao",
            "http://89.117.53.88:3003",
            "http://0.0.0.0:3003",
            "http://localhost:3001"

        ],
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization"]
    }))
    .use(betterAuth)
    .use(routes)
    .use(taskCron)

export default app