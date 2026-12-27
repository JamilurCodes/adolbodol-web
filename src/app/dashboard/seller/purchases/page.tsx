import { ResourcePanel } from "@/components/dashboard/resource-panel";
export const metadata = { title: "My purchases" };
export default function SellerPurchasesPage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">My purchases</h1><p className="mt-2 text-sm text-muted-foreground">Your seller account can also buy products like any other community member.</p></header><ResourcePanel title="Your buyer orders" endpoint="/api/orders/mine" resourceKey="orders" mode="buyer-orders" emptyLabel="No purchases yet."/></div>; }
