import { Client, ID, Storage } from "appwrite";

import { appwriteConfig } from "@/lib/appwrite/config";

export const uploadFileToStorage = async (file: File, session: string) => {
  const client = new Client()
    .setEndpoint(appwriteConfig.endpointUrl)
    .setProject(appwriteConfig.projectId)
    .setSession(session);

  const storage = new Storage(client);

  const bucketFile = await storage.createFile(
    appwriteConfig.bucketId,
    ID.unique(),
    file,
  );

  return bucketFile.$id;
};
