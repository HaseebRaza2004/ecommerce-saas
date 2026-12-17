import { OrdersManager } from "@/components/orders/OrdersManager";

export const instant = false;

export const metadata = {
  title: "Orders & PIN Unlock — Commercia Console",
};

export default function OrdersPage() {
  return <OrdersManager />;
};