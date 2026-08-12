export interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "STAFF";
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  unit: string;
  price: number;
  stock: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface ChallanItem {
  id?: string;
  productId: string;
  quantity: number;
  rate: number;
  product?: Product;
}

export interface Challan {
  id: string;
  customerId: string;
  notes: string;
  status: string;
  createdAt: string;
  customer?: Customer;
  items: ChallanItem[];
}