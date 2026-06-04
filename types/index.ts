import type { Models } from "node-appwrite";

export type FileType = "document" | "image" | "video" | "audio" | "other";

export type ActionType = {
  label: string;
  icon: string;
  value: string;
};

export interface SearchParamProps {  params: Promise<{ type?: string }>;
  searchParams: Promise<{ query?: string; sort?: string }>;
}


export interface CreateFileRecordProps {
  bucketField: string;
  ownerId: string;
  accountId: string;
  path: string;
}

export interface GetFilesProps {
  types?: string[];
  searchText?: string;
  sort?: string;
  limit?: number;
}

export interface RenameFileProps {
  fileId: string;
  name: string;
  extension: string;
  path: string;
}

export interface UpdateFileUsersProps {
  fileId: string;
  emails: string[];
  path: string;
}

export interface DeleteFileProps {
  fileId: string;
  bucketField: string;
  path: string;
}

export type FileRow = Models.DefaultRow & {
  type: FileType;
  name: string;
  url: string;
  extension: string;
  size: number;
  owner: string;
  accountId: string;
  users: string[];
  bucketField: string;
};
