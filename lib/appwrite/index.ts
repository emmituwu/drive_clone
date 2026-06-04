import { Account, Avatars, Client, Databases, Storage, TablesDB, Users } from "node-appwrite"
import { cookies } from "next/headers"

import { appwriteConfig } from "@/lib/appwrite/config"

export const createSessionClient = async () => {
  const client = new Client()
    .setEndpoint(appwriteConfig.endpointUrl)
    .setProject(appwriteConfig.projectId)

  const session = (await cookies()).get("appwrite-session")

  if (!session?.value) throw new Error("No session")

  client.setSession(session.value)

  return {
    get account() {
      return new Account(client)
    },
    get databases() {
      return new Databases(client)
    },
    get tablesDB() {
      return new TablesDB(client)
    },
  }
}

export const createAdminClient = async () => {
  if (!appwriteConfig.secretKey) {
    throw new Error("Missing APPWRITE_API_KEY in environment variables")
  }

  const client = new Client()
    .setEndpoint(appwriteConfig.endpointUrl)
    .setProject(appwriteConfig.projectId)
    .setKey(appwriteConfig.secretKey)

  return {
    get account() {
      return new Account(client)
    },
    get users() {
      return new Users(client)
    },
    get databases() {
      return new Databases(client)
    },
    get tablesDB() {
      return new TablesDB(client)
    },
    get storage() {
      return new Storage(client)
    },
    get avatars() {
      return new Avatars(client)
    },
  }
}
