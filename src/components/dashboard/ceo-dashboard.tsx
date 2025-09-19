'use client';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from '@/components/ui/card';
  import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@/components/ui/table';
  import { Badge } from '@/components/ui/badge';
  import { REQUESTS, USERS } from '@/lib/data';
  import { format, parseISO } from 'date-fns';
  import { Activity, CheckCircle, Clock, XCircle, FileText } from 'lucide-react';
  import { Request, User } from '@/types';
  import { OverviewChart } from './charts';
  import { Button } from '../ui/button';
import NewRequestDialog from '../requests/new-request-dialog';
import { useAuth } from '@/hooks/use-auth';
  
  export default function CeoDashboard() {
    const { user } = useAuth();
    const recentActivities = [...REQUESTS]
      .sort((a, b) => parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime())
      .slice(0, 5);

    const findUser = (userId: string): User | undefined => USERS.find(u => u.id === userId);
  
    return (
      <div className="grid gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Requests
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{REQUESTS.length}</div>
              <p className="text-xs text-muted-foreground">
                +2 since last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {REQUESTS.filter((r) => r.status === 'Completed').length}
              </div>
              <p className="text-xs text-muted-foreground">
                +5 this month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {REQUESTS.filter((r) => r.status !== 'Completed' && r.status !== 'Rejected').length}
              </div>
              <p className="text-xs text-muted-foreground">
                3 currently overdue
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {REQUESTS.filter((r) => r.status === 'Rejected').length}
              </div>
              <p className="text-xs text-muted-foreground">
                +1 this week
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <OverviewChart />
            </CardContent>
          </Card>
          <Card className="lg:col-span-3">
            <CardHeader className='flex-row items-center justify-between'>
              <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  An overview of the latest requests.
                </CardDescription>
              </div>
              {user?.role === 'CEO NITI' && <NewRequestDialog />}
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                {recentActivities.map((req) => (
                    <div key={req.id} className="flex items-start gap-4">
                    <Activity className="mt-1 h-5 w-5" />
                    <div className="space-y-1">
                        <p className="text-sm font-medium leading-none">
                        {req.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                        New request assigned to {findUser(req.currentAssigneeId)?.name} in {req.division}.
                        </p>
                    </div>
                    </div>
                ))}
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  