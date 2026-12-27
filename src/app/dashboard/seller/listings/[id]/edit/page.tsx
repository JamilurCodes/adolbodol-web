import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ListingForm } from "@/components/dashboard/listing-form";
export const metadata = { title: "Edit listing" };
export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <div className="space-y-6"><Link href="/dashboard/seller/listings" className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-brand"><ArrowLeft className="size-4"/>Back to listings</Link><header><h1 className="text-3xl font-black">Edit listing</h1><p className="mt-2 text-sm text-muted-foreground">Changes to approved products go through moderation again.</p></header><ListingForm listingId={id}/></div>; }
