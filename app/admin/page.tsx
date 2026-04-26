import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { isAdmin } from "@/lib/auth";
import { getMartyrs } from "@/lib/martyrs";
import { serializeMartyrs } from "@/lib/serialize";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isAdmin()) redirect("/admin/login");
  const martyrs = serializeMartyrs(await getMartyrs());
  return <AdminDashboard initialMartyrs={martyrs} />;
}
