import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@test.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@test.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: "staff@test.com" },
    update: {},
    create: {
      name: "Staff User",
      email: "staff@test.com",
      password: hashedPassword,
      role: "STAFF",
    },
  });

  const customer1 = await prisma.customer.create({
    data: {
      name: "ABC Traders",
      email: "abc@traders.com",
      phone: "9876543210",
      address: "Mumbai, Maharashtra",
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: "XYZ Industries",
      email: "xyz@industries.com",
      phone: "9123456780",
      address: "Vadodara, Gujarat",
    },
  });

  const product1 = await prisma.product.create({
    data: { name: "Steel Rod", sku: "SR-001", unit: "pcs", price: 150, stock: 200 },
  });

  const product2 = await prisma.product.create({
    data: { name: "Cement Bag", sku: "CB-001", unit: "bag", price: 380, stock: 150 },
  });

  console.log("Seed data created:");
  console.log({ admin: admin.email, staff: staff.email, customer1: customer1.name, customer2: customer2.name, product1: product1.name, product2: product2.name });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });