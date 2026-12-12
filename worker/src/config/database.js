import { PrismaClient } from "../generated/prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";

export default function createPrismaClient(env) {
  const adapter = new PrismaD1(env.DB);

  return new PrismaClient({ adapter });
}