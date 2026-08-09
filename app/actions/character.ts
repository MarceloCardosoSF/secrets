"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const CreateCharacterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .max(20, "O nome deve ter no máximo 20 caracteres."),
});

export type CreateCharacterState =
  | {
      errors?: { name?: string[] };
      message?: string;
    }
  | undefined;

export async function createCharacter(
  _state: CreateCharacterState,
  formData: FormData
): Promise<CreateCharacterState> {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const validatedFields = CreateCharacterSchema.safeParse({
    name: formData.get("name"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const masteries = await prisma.mastery.findMany({ select: { id: true } });

  const character = await prisma.character.create({
    data: {
      userId: session.user.id,
      name: validatedFields.data.name,
      // Every new character starts every mastery at level 1.
      masteries: {
        create: masteries.map((mastery) => ({ masteryId: mastery.id })),
      },
    },
  });

  redirect(`/play/${character.id}`);
}
