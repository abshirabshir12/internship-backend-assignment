import 'dotenv/config'
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { bearer } from "better-auth/plugins";
import db from "@buyanyautopart/auth-db";

export const auth = betterAuth({
  database: drizzleAdapter(db, { 
    provider: "pg",
  }), 
  emailAndPassword: {
    enabled: true,
  },
  plugins: [bearer()]
});