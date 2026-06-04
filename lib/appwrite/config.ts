export const appwriteConfig = {
  endpointUrl: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!,
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!,
  databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
  /** Appwrite "tables" (antes collections en tutoriales viejos) */
  usersCollectionId: process.env.NEXT_PUBLIC_APPWRITE_USERS_TABLES_ID!,
  filesCollectionId: process.env.NEXT_PUBLIC_APPWRITE_FILES_TABLES_ID!,
  bucketId: process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID!,
  /** Solo servidor — nunca uses NEXT_PUBLIC_ para la API key */
  secretKey:
    process.env.APPWRITE_API_KEY ??
    process.env.NEXT_APPWRITE_KEY ??
    process.env.NEXT_APPWRITE_SECRET ??
    "",
} as const
