import Link from "next/link";
import { Plus } from "lucide-react";
import { ResourcePanel } from "@/components/dashboard/resource-panel";
export const metadata = { title: "My listings" };
export default function SellerListingsPage() { return <div className="space-y-6"><header className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-3xl font-black">My listings</h1><p className="mt-2 text-sm text-muted-foreground">Manage your products, moderation status and views.</p></div><Link href="/dashboard/seller/listings/create" className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-extrabold text-white"><Plus className="size-4"/>Create listing</Link></header><ResourcePanel title="Your inventory" endpoint="/api/listings/mine" resourceKey="items" mode="seller-listings" emptyLabel="You have not created any listings yet."/></div>; }
