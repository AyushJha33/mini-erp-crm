import { Response } from "express";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../middleware/auth";

export const getCustomers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, count: customers.length, data: customers });
});

export const getCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const customer = await prisma.customer.findUnique({
    where: { id: req.params.id as string },
  });
  if (!customer) throw new AppError("Customer not found", 404);
  res.json({ success: true, data: customer });
});

export const createCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, email, phone, address, gstin } = req.body;
  if (!name) throw new AppError("Name is required", 400);

  const customer = await prisma.customer.create({
    data: { name, email, phone, address, gstin },
  });
  res.status(201).json({ success: true, data: customer });
});

export const updateCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const customer = await prisma.customer.update({
    where: { id: req.params.id as string },
    data: req.body,
  });
  res.json({ success: true, data: customer });
});

export const deleteCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  await prisma.customer.delete({ where: { id: req.params.id as string } });
  res.json({ success: true, message: "Customer deleted" });
});