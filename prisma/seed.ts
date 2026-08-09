import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const MASTERIES = [
  { key: "foraging", name: "Foraging", description: "Colete ervas, frutas e recursos silvestres." },
  { key: "fishing", name: "Fishing", description: "Pesque em rios, lagos e mares." },
  { key: "mining", name: "Mining", description: "Extraia minérios e pedras preciosas." },
  { key: "woodcutting", name: "Woodcutting", description: "Corte árvores para obter madeira." },
  { key: "farming", name: "Farming", description: "Plante e colha safras." },
  { key: "smithing", name: "Smithing", description: "Forje armas e armaduras a partir de metais." },
  { key: "cooking", name: "Cooking", description: "Prepare alimentos e receitas." },
  { key: "crafting", name: "Crafting", description: "Construa itens e equipamentos diversos." },
];

async function main() {
  for (const mastery of MASTERIES) {
    await prisma.mastery.upsert({
      where: { key: mastery.key },
      update: { name: mastery.name, description: mastery.description },
      create: mastery,
    });
  }
  console.log(`Seeded ${MASTERIES.length} masteries.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
