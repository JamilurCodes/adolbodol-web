import { ResourcePanel } from "@/components/dashboard/resource-panel";
export const metadata = { title: "My orders" };
export default function MyOrdersPage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">My orders</h1><p className="mt-2 text-sm text-muted-foreground">View payment progress, order status, and delivery actions.</p></header><ResourcePanel title="Purchase history" endpoint="/api/orders/mine" resourceKey="orders" mode="buyer-orders" emptyLabel="No purchases yet. Browse the marketplace to find something you need."/></div>; }
