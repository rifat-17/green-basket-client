
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db('greenBasket');

const authBaseUrl = process.env.BETTER_AUTH_URL?.trim().replace(/\/+$/, "");

export const auth = betterAuth({
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "CUSTOMER",
                input: true,
            },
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
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const requestedRole = (user as { role?: unknown }).role;
                    const safeRole =
                        requestedRole === "STORE_MANAGER"
                            ? "STORE_MANAGER"
                            : "CUSTOMER";
                    return {
                        data: {
                            ...user,
                            role: safeRole,
                        },
                    };
                },
            },
        },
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