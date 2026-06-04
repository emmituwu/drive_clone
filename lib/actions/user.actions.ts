"use server"

import { cache } from "react"
import { ID, Query, type Models } from "node-appwrite"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { avatarPlaceholderUrl } from "@/constants"
import { createAdminClient, createSessionClient } from "@/lib/appwrite"
import { appwriteConfig } from "@/lib/appwrite/config"
import { parseStringify } from "@/lib/utils"

type UserRow = Models.DefaultRow & {
  accountId: string
  email: string
  fullName: string
  avatar: string
}

const getUserByEmail = async (email: string): Promise<UserRow | null> => {
  const { tablesDB } = await createAdminClient()

  const result = await tablesDB.listRows<UserRow>({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.usersCollectionId,
    queries: [Query.equal("email", email)],
  })

  return result.total > 0 ? result.rows[0] : null
}

const handleError = (error: unknown, message: string): never => {
  console.error(message, error)
  throw error instanceof Error ? error : new Error(message)
}

export const sendEmailOTP = async ({
  email,
  accountId,
}: {
  email: string
  accountId?: string
}) => {
  const { account } = await createAdminClient()

  try {
    const token = await account.createEmailToken({
      userId: accountId ?? ID.unique(),
      email,
    })

    return token.userId
  } catch (error) {
    handleError(error, "Failed to send email OTP")
  }
}

export const createAccount = async ({
  fullName,
  email,
}: {
  fullName: string
  email: string
}) => {
  const existingUser = await getUserByEmail(email)

  if (existingUser) {
    return parseStringify({
      accountId: null,
      error: "Ya existe una cuenta con este email. Iniciá sesión en su lugar.",
    })
  }

  const accountId = await sendEmailOTP({ email })
  if (!accountId) throw new Error("Failed to send an OTP")

  const { tablesDB } = await createAdminClient()

  await tablesDB.createRow({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.usersCollectionId,
    rowId: ID.unique(),
    data: {
      fullName,
      email,
      avatar: avatarPlaceholderUrl,
      accountId,
    },
  })

  return parseStringify({ accountId })
}

export const verifySecret = async ({
  accountId,
  password,
}: {
  accountId: string
  password: string
}) => {
  try {
    const { account } = await createAdminClient()

    const session = await account.createSession({
      userId: accountId,
      secret: password,
    })

    const cookieStore = await cookies()
    cookieStore.set("appwrite-session", session.secret, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
    })

    return parseStringify({ sessionId: session.$id })
  } catch (error) {
    handleError(error, "Failed to verify OTP")
  }
}

export const getCurrentUser = cache(async () => {
  try {
    const { tablesDB, account } = await createSessionClient()

    const authUser = await account.get()

    const result = await tablesDB.listRows<UserRow>({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.usersCollectionId,
      queries: [Query.equal("accountId", authUser.$id)],
    })

    if (result.total <= 0) return null

    return parseStringify(result.rows[0])
  } catch (error) {
    console.error("getCurrentUser", error)
    return null
  }
})

export const signOutUser = async () => {
  try {
    const { account } = await createSessionClient()
    await account.deleteSession("current")
    ;(await cookies()).delete("appwrite-session")
  } catch (error) {
    handleError(error, "Failed to sign out user")
  } finally {
    redirect("/sign-in")
  }
}

export const signInUser = async ({ email }: { email: string }) => {
  try {
    const existingUser = await getUserByEmail(email)

    if (existingUser) {
      await sendEmailOTP({ email, accountId: existingUser.accountId })
      return parseStringify({ accountId: existingUser.accountId })
    }

    return parseStringify({ accountId: null, error: "Usuario no encontrado" })
  } catch (error) {
    handleError(error, "Failed to sign in user")
  }
}
