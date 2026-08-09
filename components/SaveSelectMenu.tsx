"use client";

import { useRouter } from "next/navigation";
import { useState, type DragEvent } from "react";

type SaveSlot = {
  id: string;
  title: string;
  subtitle: string;
  isNew?: boolean;
};

export type CharacterSummary = {
  id: string;
  name: string;
  level: number;
};

function toSaveSlot(character: CharacterSummary): SaveSlot {
  return {
    id: character.id,
    title: character.name,
    subtitle: `Nível ${character.level}`,
  };
}

const NEW_CHARACTER_SLOT: SaveSlot = {
  id: "new",
  title: "Novo personagem",
  subtitle: "Começar uma nova jornada",
  isNew: true,
};

export function SaveSelectMenu({ characters }: { characters: CharacterSummary[] }) {
  const router = useRouter();
  const [availableSaves, setAvailableSaves] = useState<SaveSlot[]>([
    ...characters.map(toSaveSlot),
    NEW_CHARACTER_SLOT,
  ]);
  const [selectedSave, setSelectedSave] = useState<SaveSlot | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  function selectSave(save: SaveSlot) {
    setAvailableSaves((current) => current.filter((s) => s.id !== save.id));
    setSelectedSave(save);
  }

  function clearSelection() {
    if (!selectedSave) return;
    setAvailableSaves((current) => [...current, selectedSave]);
    setSelectedSave(null);
  }

  function handleDragStart(event: DragEvent<HTMLButtonElement>, save: SaveSlot) {
    event.dataTransfer.setData("text/plain", save.id);
    event.dataTransfer.effectAllowed = "move";
    setDraggingId(save.id);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragOver(false);
    const id = event.dataTransfer.getData("text/plain");
    const save = availableSaves.find((s) => s.id === id);
    if (save) selectSave(save);
  }

  function handleContinue() {
    if (!selectedSave) return;
    router.push(selectedSave.isNew ? "/menu/new" : `/play/${selectedSave.id}`);
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <h2 className="text-lg font-medium text-black dark:text-zinc-50">Escolha seu save:</h2>

      {/* Drop zone */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`flex h-24 w-full items-center justify-center rounded-lg border-2 border-dashed px-4 text-sm transition-colors ${
          isDragOver
            ? "border-zinc-950 bg-black/[.04] dark:border-zinc-50 dark:bg-white/[.08]"
            : "border-black/[.15] dark:border-white/[.2]"
        }`}
      >
        {selectedSave ? (
          <div className="flex w-full items-center justify-between gap-3">
            <div className="text-left">
              <p className="font-medium text-black dark:text-zinc-50">{selectedSave.title}</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{selectedSave.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={clearSelection}
              className="rounded-full border border-black/[.08] px-3 py-1 text-xs hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
            >
              Remover
            </button>
          </div>
        ) : (
          <p className="text-zinc-500 dark:text-zinc-500">Arraste um save para cá</p>
        )}
      </div>

      {/* Save slots — draggable, with click as a fallback (touch/keyboard friendly) */}
      <div className="flex w-full flex-wrap justify-center gap-3">
        {availableSaves.map((save) => (
          <button
            key={save.id}
            type="button"
            draggable
            onDragStart={(event) => handleDragStart(event, save)}
            onDragEnd={() => setDraggingId(null)}
            onClick={() => selectSave(save)}
            className={`w-36 cursor-grab rounded-lg border border-black/[.08] bg-white px-4 py-3 text-left text-sm transition-opacity active:cursor-grabbing dark:border-white/[.145] dark:bg-zinc-950 ${
              draggingId === save.id ? "opacity-40" : "opacity-100"
            }`}
          >
            <p className="font-medium text-black dark:text-zinc-50">{save.title}</p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{save.subtitle}</p>
          </button>
        ))}
        {availableSaves.length === 0 && (
          <p className="text-sm text-zinc-500">Todos os saves foram selecionados.</p>
        )}
      </div>

      <button
        type="button"
        disabled={!selectedSave}
        onClick={handleContinue}
        className="mt-2 rounded-full bg-foreground px-6 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-[#ccc]"
      >
        Continuar
      </button>
    </div>
  );
}
