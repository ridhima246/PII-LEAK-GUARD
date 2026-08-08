"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function saveScanHistory(
  riskScore: string,
  piiTypesFound: string[],
  actionTaken: string
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Unauthorized" };

  try {
    await prisma.scan.create({
      data: {
        userId: session.user.id,
        riskScore,
        piiTypesFound: JSON.stringify(piiTypesFound),
        actionTaken,
      },
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to save scan history", error);
    return { error: "Failed to save" };
  }
}

export async function getUserSettings() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  try {
    let settings = await prisma.settings.findUnique({
      where: { userId: session.user.id },
    });

    if (!settings) {
      settings = await prisma.settings.create({
        data: { userId: session.user.id }
      });
    }

    return settings;
  } catch (error) {
    console.error("Failed to fetch settings", error);
    return null;
  }
}

export async function updateSettings(data: any) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Unauthorized" };

  try {
    await prisma.settings.update({
      where: { userId: session.user.id },
      data,
    });
    revalidatePath("/settings");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to update settings", error);
    return { error: "Failed to update" };
  }
}
