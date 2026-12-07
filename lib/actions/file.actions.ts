"use server";

import { cookies } from "next/headers";
import { ID, Query } from "node-appwrite";
import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/actions/user.actions";
import { createAdminClient } from "@/lib/appwrite";
import { appwriteConfig } from "@/lib/appwrite/config";
import { constructFileUrl, getFileType, parseStringify } from "@/lib/utils";
import type {
  CreateFileRecordProps,
  DeleteFileProps,
  FileRow,
  FileType,
  GetFilesProps,
  RenameFileProps,
  UpdateFileUsersProps,
} from "@/types";

const handleError = (error: unknown, message: string): never => {
  const detail =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : String(error);

  console.error(message, detail, error);
  throw error instanceof Error ? error : new Error(`${message}: ${detail}`);
};

export const getUploadSession = async () => {
  const session = (await cookies()).get("appwrite-session");

  if (!session?.value) {
    throw new Error("User is not authenticated.");
  }

  return session.value;
};

export const createFileRecord = async ({
  bucketField,
  ownerId,
  accountId,
  path,
}: CreateFileRecordProps) => {
  const { storage, tablesDB } = await createAdminClient();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.$id !== ownerId) {
      throw new Error("User is not authorized to upload files.");
    }

    const bucketFile = await storage.getFile(
      appwriteConfig.bucketId,
      bucketField,
    );

    const { type, extension } = getFileType(bucketFile.name);

    const fileDocument = {
      type,
      name: bucketFile.name,
      url: constructFileUrl(bucketFile.$id),
      extension,
      size: bucketFile.sizeOriginal,
      owner: ownerId,
      accountId,
      users: [] as string[],
      bucketField: bucketFile.$id,
    };

    const newFile = await tablesDB
      .createRow({
        databaseId: appwriteConfig.databaseId,
        tableId: appwriteConfig.filesCollectionId,
        rowId: ID.unique(),
        data: fileDocument,
      })
      .catch(async (error: unknown) => {
        await storage.deleteFile(appwriteConfig.bucketId, bucketField);
        handleError(error, "Failed to create file document");
      });

    revalidatePath(path);
    return parseStringify(newFile);
  } catch (error) {
    handleError(error, "Failed to create file record");
  }
};

const createQueries = (
  currentUser: { $id: string; email: string },
  types: string[],
  searchText: string,
  sort: string,
  limit?: number,
) => {
  const queries = [
    Query.or([
      Query.equal("owner", [currentUser.$id]),
      Query.contains("users", [currentUser.email]),
    ]),
  ];

  if (types.length > 0) queries.push(Query.equal("type", types));
  if (searchText) queries.push(Query.contains("name", searchText));
  if (limit) queries.push(Query.limit(limit));

  if (sort) {
    const [sortBy, orderBy] = sort.split("-");
    queries.push(
      orderBy === "asc" ? Query.orderAsc(sortBy) : Query.orderDesc(sortBy),
    );
  }

  return queries;
};

export const getFiles = async ({
  types = [],
  searchText = "",
  sort = "$createdAt-desc",
  limit,
}: GetFilesProps) => {
  const { tablesDB } = await createAdminClient();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) throw new Error("User not found");

    const queries = createQueries(currentUser, types, searchText, sort, limit);

    const files = await tablesDB.listRows<FileRow>({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.filesCollectionId,
      queries,
    });

    return parseStringify(files);
  } catch (error) {
    handleError(error, "Failed to get files");
  }
};

// Busca el archivo en la base y revisa que sea de quien hace el pedido.
// Sin esto, cualquiera con sesión podía renombrar, compartir o borrar
// archivos ajenos con solo conocer su id.
const getOwnedFile = async (fileId: string) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error("User is not authenticated.");

  const { tablesDB } = await createAdminClient();
  const file = await tablesDB.getRow<FileRow>({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.filesCollectionId,
    rowId: fileId,
  });

  if (file.owner !== currentUser.$id) {
    throw new Error("Only the owner can change this file.");
  }

  return { file, currentUser };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_SHARED_USERS = 50;

export const renameFile = async ({ fileId, name, path }: RenameFileProps) => {
  const { tablesDB } = await createAdminClient();

  try {
    const { file } = await getOwnedFile(fileId);

    const cleanName = name.trim();
    if (!cleanName || cleanName.length > 200 || /[\\/]/.test(cleanName)) {
      throw new Error("Invalid file name.");
    }

    // la extensión sale de la base, no de lo que manda el navegador
    const newName = `${cleanName}.${file.extension}`;
    const updatedFile = await tablesDB.updateRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.filesCollectionId,
      rowId: fileId,
      data: { name: newName },
    });

    revalidatePath(path);
    return parseStringify(updatedFile);
  } catch (error) {
    handleError(error, "Failed to rename file");
  }
};

export const updateFileUsers = async ({
  fileId,
  emails,
  path,
}: UpdateFileUsersProps) => {
  const { tablesDB } = await createAdminClient();

  try {
    const { currentUser } = await getOwnedFile(fileId);

    const users = [
      ...new Set(emails.map((email) => email.trim())),
    ].filter((email) => email && email !== currentUser.email);

    if (users.length > MAX_SHARED_USERS || !users.every((e) => EMAIL.test(e))) {
      throw new Error("Invalid email list.");
    }

    const updatedFile = await tablesDB.updateRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.filesCollectionId,
      rowId: fileId,
      data: { users },
    });

    revalidatePath(path);
    return parseStringify(updatedFile);
  } catch (error) {
    handleError(error, "Failed to update file users");
  }
};

export const deleteFile = async ({ fileId, path }: DeleteFileProps) => {
  const { tablesDB, storage } = await createAdminClient();

  try {
    // el archivo a borrar del bucket sale de la base, no del navegador
    const { file } = await getOwnedFile(fileId);

    await tablesDB.deleteRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.filesCollectionId,
      rowId: fileId,
    });

    await storage.deleteFile(appwriteConfig.bucketId, file.bucketField);

    revalidatePath(path);
    return parseStringify({ status: "success" });
  } catch (error) {
    handleError(error, "Failed to delete file");
  }
};

export async function getTotalSpaceUsed() {
  try {
    const { tablesDB } = await createAdminClient();
    const currentUser = await getCurrentUser();

    if (!currentUser) throw new Error("User is not authenticated.");

    const files = await tablesDB.listRows<FileRow>({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.filesCollectionId,
      queries: [Query.equal("owner", [currentUser.$id])],
    });

    const totalSpace = {
      image: { size: 0, latestDate: "" },
      document: { size: 0, latestDate: "" },
      video: { size: 0, latestDate: "" },
      audio: { size: 0, latestDate: "" },
      other: { size: 0, latestDate: "" },
      used: 0,
      all: 2 * 1024 * 1024 * 1024,
    };

    files.rows.forEach((file) => {
      const fileType = file.type as FileType;
      totalSpace[fileType].size += file.size;
      totalSpace.used += file.size;

      if (
        !totalSpace[fileType].latestDate ||
        new Date(file.$updatedAt) > new Date(totalSpace[fileType].latestDate)
      ) {
        totalSpace[fileType].latestDate = file.$updatedAt;
      }
    });

    return parseStringify(totalSpace);
  } catch (error) {
    console.error("Error calculating total space used:", error);

    return parseStringify({
      image: { size: 0, latestDate: "" },
      document: { size: 0, latestDate: "" },
      video: { size: 0, latestDate: "" },
      audio: { size: 0, latestDate: "" },
      other: { size: 0, latestDate: "" },
      used: 0,
      all: 2 * 1024 * 1024 * 1024,
    });
  }
}
