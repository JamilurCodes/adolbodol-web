import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata = { title: "Profile settings" };

export default function AdminProfilePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-black">Profile settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">Keep your administrator name and contact details up to date.</p>
      </header>
      <ProfileForm />
    </div>
  );
}
