import { CategoryManager } from "@/components/dashboard/category-manager";
export const metadata = { title: "Manage categories" };
export default function AdminCategoriesPage() { return <div className="space-y-6"><header><h1 className="text-3xl font-black">Manage categories</h1><p className="mt-2 text-sm text-muted-foreground">Organize the marketplace with clear, searchable product categories.</p></header><CategoryManager/></div>; }
