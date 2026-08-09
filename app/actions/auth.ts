"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/auth";
import {
  SignupFormSchema,
  type SignupFormState,
  LoginFormSchema,
  type LoginFormState,
} from "@/lib/validations/auth";

export async function signup(_state: SignupFormState, formData: FormData): Promise<SignupFormState> {
  const validatedFields = SignupFormSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { name, username, email, password } = validatedFields.data;

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existingUser) {
    return {
      message:
        existingUser.email === email
          ? "Já existe uma conta com este e-mail."
          : "Este nome de usuário já está em uso.",
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { name, username, email, passwordHash },
  });

  await signIn("credentials", { identifier: email, password, redirectTo: "/menu" });
}

export async function login(_state: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const validatedFields = LoginFormSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  try {
    await signIn("credentials", {
      ...validatedFields.data,
      redirectTo: "/menu",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: "E-mail/usuário ou senha inválidos." };
    }
    throw error;
  }
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}

export async function loginWithGoogle() {
  await signIn("google", { redirectTo: "/menu" });
}
