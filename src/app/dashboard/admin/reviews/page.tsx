import { ResourcePanel } from "@/components/dashboard/resource-panel";
export const metadata = { title: "Manage reviews" };
export default function AdminReviewsPage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">Manage reviews</h1><p className="mt-2 text-sm text-muted-foreground">Remove abusive or fraudulent reviews while retaining verified buyer feedback.</p></header><ResourcePanel title="Community reviews" endpoint="/api/admin/reviews" resourceKey="reviews" mode="admin-reviews" emptyLabel="No reviews submitted yet."/></div>; }
