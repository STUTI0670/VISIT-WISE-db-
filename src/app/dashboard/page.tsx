'use client';
import { useAuth } from "@/hooks/use-auth";
import UnifiedDashboard from "@/components/dashboard/unified-dashboard";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col gap-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
        <UnifiedDashboard />
    </div>
  )
}
