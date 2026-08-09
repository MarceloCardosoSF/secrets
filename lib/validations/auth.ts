import { z } from "zod";

export const SignupFormSchema = z.object({
  name: z.string().trim().min(2, "O nome deve ter pelo menos 2 caracteres."),
  username: z
    .string()
    .trim()
    .min(3, "O usuário deve ter pelo menos 3 caracteres.")
    .max(20, "O usuário deve ter no máximo 20 caracteres.")
    .regex(/^[a-zA-Z0-9_]+$/, "Use apenas letras, números e underscore."),
  email: z.email("Informe um e-mail válido.").trim(),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .regex(/[a-zA-Z]/, "A senha deve conter pelo menos uma letra.")
    .regex(/[0-9]/, "A senha deve conter pelo menos um número."),
});

export type SignupFormState =
  | {
      errors?: {
        name?: string[];
        username?: string[];
        email?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export const LoginFormSchema = z.object({
  identifier: z.string().trim().min(1, "Informe seu e-mail ou usuário."),
  password: z.string().min(1, "Informe a senha."),
});

export type LoginFormState =
  | {
      errors?: {
        identifier?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

