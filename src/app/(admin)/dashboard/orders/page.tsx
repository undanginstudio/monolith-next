import React from "react";
import { db } from "@/server/db";
import { orders } from "@/server/schema/orders";
import { desc } from "drizzle-orm";
import { getSession } from "@/lib/session";
import { OrderListClient } from "@/features/orders/components/OrderListClient";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Orders | undangin.studio",
};

export default async function OrdersPage() {
  const session = await getSession();
  
  if (!session) {
    redirect("/login");
  }

  // Fetch all orders, ordered by newest first
  // In a real production app, we would add pagination (limit/offset)
  const allOrders = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt));

  return (
    <div className="w-full mx-auto">
      <OrderListClient 
        orders={allOrders} 
        userRole={session.role} 
      />
    </div>
  );
}
