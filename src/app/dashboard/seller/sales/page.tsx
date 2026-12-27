import { ResourcePanel } from "@/components/dashboard/resource-panel";
export const metadata = { title: "Sales and orders" };
export default function SellerSalesPage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">Sales & orders</h1><p className="mt-2 text-sm text-muted-foreground">View paid orders and mark eligible purchases as shipped.</p></header><ResourcePanel title="Orders for your listings" endpoint="/api/orders/seller" resourceKey="orders" mode="seller-orders" emptyLabel="No paid orders have arrived yet."/></div>; }
