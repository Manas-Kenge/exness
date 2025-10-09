import prisma from "./dbconfig";

export async function savetradeBatch(tradeBatch: any[]) {
  if (tradeBatch.length === 0) {
    return;
  }
  const res = await prisma.trade.createMany({
    data: tradeBatch,
    skipDuplicates: true,
  });
  console.log("Updated the batch <3 :" + res.count);
}
