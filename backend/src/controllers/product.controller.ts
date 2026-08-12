import { Response } from "express";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../middleware/auth";

export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, count: products.length, data: products });
});

export const getProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id as string },
  });
  if (!product) throw new AppError("Product not found", 404);
  res.json({ success: true, data: product });
});

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, sku, description, unit, price, stock } = req.body;
  if (!name || !sku || price === undefined) {
    throw new AppError("Name, SKU and price are required", 400);
  }

  const product = await prisma.product.create({
    data: {
      name,
      sku,
      description,
      unit: unit || "pcs",
      price,
      stock: stock || 0,
    },
  });
  res.status(201).json({ success: true, data: product });
});

export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await prisma.product.update({
    where: { id: req.params.id as string },
    data: req.body,
  });
  res.json({ success: true, data: product });
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  await prisma.product.delete({ where: { id: req.params.id as string } });
  res.json({ success: true, message: "Product deleted" });
});