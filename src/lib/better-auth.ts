
import Elysia from "elysia"
import { auth } from "./auth"

export const betterAuth = new Elysia({ name: 'better-auth' })
    .mount(auth.handler)
    .macro({
        auth: {
            async resolve({ status, request: { headers } }) {
                const session = await auth.api.getSession({
                    headers
                })

                if (!session) return status(401, {
                    message: "Unauthorized",
                    code: "UNAUTHORIZED",
                    timestamp: new Date().toISOString()
                })

                return {
                    user: session.user,
                    session: session.session
                }
            }
        }
    })