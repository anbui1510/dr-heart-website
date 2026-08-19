import { PrismaClient } from "@prisma/client";
import { verifyPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({ where: { username: "bsan" } });
  if (!user) {
    console.log("FAIL: user bsan not found");
    return;
  }
  const ok = user.passwordHash
    ? await verifyPassword("123456", user.passwordHash)
    : false;
  console.log(ok ? "OK: bsan password valid" : "FAIL: password invalid");
  console.log("users:", await prisma.user.count());
}

main()
  .finally(() => prisma.$disconnect());
