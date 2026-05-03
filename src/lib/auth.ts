
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { openAPI } from "better-auth/plugins"
import * as schema from '../db/schemas'
import { generate_password, verify_password } from '../utils/generate_password'
import { localization } from "better-auth-localization";
import { db } from '../db'
const baseURL = process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://event.yennda.ao"


export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  plugins: [
    openAPI(),
    localization({
      defaultLocale: "pt-BR", // Use built-in Portuguese translations
      fallbackLocale: "default" // Fallback to English
    })
  ],
  secret: process.env.BETTER_AUTH_SECRET!,
  user: {
    modelName: "utilizadores",
    additionalFields: {
      role: {
        type: "string",
        default: "estudante"
      },
      telefone: {
        type: "string",
        default: ""
      },
      departamento_id: {
        type: "string",
        default: null,
        required: false,
      },
    }
  },
  advanced: {
    database: {
      generateId: false,
    },

  },

  basePath: '/api/auth',
  baseURL: baseURL,

  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    'http://localhost:3003',
    "https://event-management-platform-phi-two.vercel.app",
    "https://event.yennda.ao",
    "https://www.event.yennda.ao",
    "http://89.117.53.88:3003",
    "http://0.0.0.0:3003",
    "http://localhost:3001"
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignUpOnSignIn: false,

    password: {
      hash: async (password: string) => await generate_password(password),
      verify: async ({ password, hash }) => await verify_password(password, hash),
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },

})

export type Session = typeof auth.$Infer.Session
