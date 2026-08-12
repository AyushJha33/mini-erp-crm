import prisma from "../config/prisma";

export const generateChallanNumber = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const count = await prisma.challan.count({
    where: {
      createdAt: {
        gte: new Date(`${year}-01-01`),
        lt: new Date(`${year + 1}-01-01`),
      },
    },
  });
  const number = (count + 1).toString().padStart(4, "0");
  return `CH-${year}-${number}`;
};