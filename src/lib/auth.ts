
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import {
    roleAdditionalField,
    roleDatabaseHooks,
} from "./auth-role-guard";
import { registrationPasswordGuard } from "./auth-password-guard";

import {
    resolveMongoDatabaseName,
    resolveMongoUri,
} from "./mongodb-config";

const client = new MongoClient(resolveMongoUri(process.env.MONGODB_URI));
const db = client.db(resolveMongoDatabaseName(process.env.MONGODB_DB_NAME));

const authBaseUrl = process.env.BETTER_AUTH_URL?.trim().replace(/\/+$/, "");

export const auth = betterAuth({
    user: {
        additionalFields: {
            role: roleAdditionalField,
            phone: {
                type: "string",
                required: false,
                defaultValue: "",
                input: false,
            },
            address: {
                type: "string",
                required: false,
                defaultValue: "",
                input: false,
            },
        },
    },
    databaseHooks: roleDatabaseHooks,
    hooks: {
        before: registrationPasswordGuard,
    },
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
        maxPasswordLength: 128,
    },

    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    database: mongodbAdapter(db, {
        client,
    }),

    plugins: [
        jwt({
            jwt: {
                issuer: authBaseUrl,
                audience: authBaseUrl,
            },
        }),
    ],
});