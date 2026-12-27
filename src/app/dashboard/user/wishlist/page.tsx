import { ResourcePanel } from "@/components/dashboard/resource-panel";
export const metadata = { title: "Saved items" };
export default function WishlistPage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">Saved items</h1><p className="mt-2 text-sm text-muted-foreground">The listings you want to come back to.</p></header><ResourcePanel title="Your wishlist" endpoint="/api/wishlist" resourceKey="items" mode="user-wishlist" emptyLabel="Your wishlist is empty. Save listings to find them here."/></div>; }
