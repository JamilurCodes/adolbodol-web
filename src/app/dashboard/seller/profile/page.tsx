import { ProfileForm } from "@/components/dashboard/profile-form";
export const metadata = { title: "Business profile" };
export default function SellerProfilePage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">Business profile</h1><p className="mt-2 text-sm text-muted-foreground">Keep your seller identity and contact information up to date.</p></header><ProfileForm seller/></div>; }
