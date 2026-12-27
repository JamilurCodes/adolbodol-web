import { ProfileForm } from "@/components/dashboard/profile-form";
export const metadata = { title: "Profile settings" };
export default function UserProfilePage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">Profile settings</h1><p className="mt-2 text-sm text-muted-foreground">Keep your name and contact details current so buyers and sellers can coordinate safely.</p></header><ProfileForm/></div>; }
