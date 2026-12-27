import { ResourcePanel } from "@/components/dashboard/resource-panel";
export const metadata = { title: "My reviews" };
export default function MyReviewsPage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">My reviews</h1><p className="mt-2 text-sm text-muted-foreground">Feedback you have left after completed purchases.</p></header><ResourcePanel title="Submitted reviews" endpoint="/api/reviews/mine" resourceKey="reviews" mode="user-reviews" emptyLabel="You have not left any reviews yet."/></div>; }
