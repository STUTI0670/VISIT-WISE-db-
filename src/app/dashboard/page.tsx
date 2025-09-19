'use client';
import CeoDashboard from "@/components/dashboard/ceo-dashboard";
import TaskDashboard from "@/components/dashboard/task-dashboard";
import { useAuth } from "@/hooks/use-auth";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading...</div>;
  }

  const renderDashboard = () => {
    switch (user.role) {
      case 'CEO NITI':
      case 'PMO Viewer':
        return <CeoDashboard />;
      case 'State Advisor':
      case 'State YP':
      case 'Division HOD':
      case 'Division YP':
        return <TaskDashboard />;
      default:
        return <div>Welcome to VisitWise!</div>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
        {renderDashboard()}
    </div>
  )
}
