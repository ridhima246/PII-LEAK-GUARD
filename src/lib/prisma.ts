import { PrismaClient } from "@prisma/client";
import { createClient } from "@libsql/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

// We define a function to instantiate Prisma with the Turso adapter.
// If DATABASE_URL starts with "file:", it's a local SQLite file.
// If it starts with "libsql://" or "https://", we must use the Turso client.
const createPrismaClient = () => {
  const url = process.env.DATABASE_URL || "file:./dev.db";

  if (url.startsWith("libsql://") || url.startsWith("https://") || url.startsWith("wss://")) {
    const libsql = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    const adapter = new PrismaLibSQL(libsql);
    return new PrismaClient({ adapter });
  }

  // Fallback to local SQLite if it's a file URL.
  return new PrismaClient();
};

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
