import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default async function PlayPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const { id } = await params;

  const character = await prisma.character.findUnique({
    where: { id },
    include: { masteries: { include: { mastery: true }, orderBy: { mastery: { key: "asc" } } } },
  });

  // Only the owning user can view their own character.
  if (!character || character.userId !== session.user.id) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-8 bg-zinc-50 px-4 py-16 dark:bg-black">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">{character.name}</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Nível {character.level} · {character.exp} exp · {character.gold} ouro
        </p>
      </div>

      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        {character.masteries.map(({ mastery, level }) => (
          <div
            key={mastery.id}
            className="rounded-lg border border-black/[.08] bg-white px-4 py-3 dark:border-white/[.145] dark:bg-zinc-950"
          >
            <p className="font-medium text-black dark:text-zinc-50">{mastery.name}</p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Nível {level}</p>
          </div>
        ))}
      </div>

      <Link
        href="/menu"
        className="rounded-full border border-black/[.08] px-5 py-2 text-sm font-medium transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
      >
        Voltar ao menu
      </Link>
    </div>
  );
}
