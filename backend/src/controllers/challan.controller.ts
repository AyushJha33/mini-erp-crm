import { Response } from "express";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../middleware/auth";
import { generateChallanNumber } from "../utils/generateChallanNumber";

export const getChallans = asyncHandler(async (req: AuthRequest, res: Response) => {
  const challans = await prisma.challan.findMany({
    include: {
      customer: true,
      createdBy: { select: { id: true, name: true, email: true } },
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, count: challans.length, data: challans });
});

export const getChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const challan = await prisma.challan.findUnique({
    where: { id: req.params.id as string },
    include: {
      customer: true,
      createdBy: { select: { id: true, name: true, email: true } },
      items: { include: { product: true } },
    },
  });
  if (!challan) throw new AppError("Challan not found", 404);
  res.json({ success: true, data: challan });
});

export const createChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { customerId, notes, items } = req.body;

  if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
    throw new AppError("Customer and at least one item are required", 400);
  }

  let totalAmount = 0;
  const challanItems = items.map((item: any) => {
    const amount = Number(item.quantity) * Number(item.rate);
    totalAmount += amount;
    return {
      productId: item.productId,
      quantity: Number(item.quantity),
      rate: Number(item.rate),
      amount,
    };
  });

  const challanNumber = await generateChallanNumber();

  const challan = await prisma.challan.create({
    data: {
      challanNumber,
      customerId,
      createdById: req.user!.id,
      notes,
      totalAmount,
      status: "DRAFT",
      items: {
        create: challanItems,
      },
    },
    include: {
      customer: true,
      items: { include: { product: true } },
    },
  });

  res.status(201).json({ success: true, data: challan });
});

export const confirmChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const challan = await prisma.challan.findUnique({
    where: { id: req.params.id as string },
    include: { items: true },
  });

  if (!challan) throw new AppError("Challan not found", 404);
  if (challan.status !== "DRAFT") {
    throw new AppError("Only DRAFT challans can be confirmed", 400);
  }

  // Check stock availability
  for (const item of challan.items) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
    });
    if (!product) throw new AppError("Product not found", 404);
    if (product.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for product. Available: ${product.stock}, Required: ${item.quantity}`,
        400
      );
    }
  }

  // Deduct stock and update status in a transaction
  await prisma.$transaction(async (tx) => {
    for (const item of challan.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await tx.challan.update({
      where: { id: challan.id },
      data: { status: "CONFIRMED" },
    });
  });

  const updated = await prisma.challan.findUnique({
    where: { id: challan.id },
    include: {
      customer: true,
      items: { include: { product: true } },
    },
  });

  res.json({
    success: true,
    data: updated,
    message: "Challan confirmed and stock deducted",
  });
});

export const cancelChallan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const challan = await prisma.challan.findUnique({
    where: { id: req.params.id as string },
    include: { items: true },
  });

  if (!challan) throw new AppError("Challan not found", 404);
  if (challan.status === "CANCELLED") {
    throw new AppError("Challan is already cancelled", 400);
  }

  if (challan.status === "CONFIRMED") {
    await prisma.$transaction(async (tx) => {
      for (const item of challan.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
      await tx.challan.update({
        where: { id: challan.id },
        data: { status: "CANCELLED" },
      });
    });
  } else {
    await prisma.challan.update({
      where: { id: challan.id },
      data: { status: "CANCELLED" },
    });
  }

  res.json({ success: true, message: "Challan cancelled" });
});