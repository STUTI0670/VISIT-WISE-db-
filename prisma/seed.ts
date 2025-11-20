import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.role.createMany({
    data: [
      { name: "NITI_CEO", description: "National-level super admin" },
      { name: "SPMO", description: "Senior PMO Officer" },
      { name: "STATE_ADVISOR", description: "State Advisor" }
    ],
    skipDuplicates: true
  });

  console.log("Seed data inserted successfully!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
