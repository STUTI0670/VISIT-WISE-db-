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
import { REQUESTS } from '@/lib/data';
import { useAuth } from '@/hooks/use-auth';
import { Request } from '@/types';
import { format, parseISO } from 'date-fns';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function TaskDashboard() {
  const { user } = useAuth();
  if (!user) return null;

  const myTasks = REQUESTS.filter((r) => r.currentAssigneeId === user.id && r.status !== 'Completed' && r.status !== 'Rejected');
  const recentRequests = REQUESTS.filter(r => r.status === 'Completed' || r.status === 'Rejected').slice(0, 5);


  const getStatusVariant = (status: Request['status']) => {
    switch (status) {
        case 'Completed': return 'default';
        case 'Rejected': return 'destructive';
        default: return 'secondary';
    }
  }


  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <Card>
        <CardHeader className="px-7">
          <CardTitle>My Pending Tasks</CardTitle>
          <CardDescription>
            Requests that require your immediate attention.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request</TableHead>
                <TableHead className="hidden sm:table-cell">State</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Due Date</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myTasks.length > 0 ? myTasks.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="font-medium">{request.title}</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      {request.division}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{request.state}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge className="text-xs" variant={getStatusVariant(request.status)}>
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{format(parseISO(request.dueDate), 'PPP')}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/requests/${request.id}`}>View</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">No pending tasks.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="px-7">
          <CardTitle>Recent Requests</CardTitle>
          <CardDescription>
            An overview of recently closed requests you were involved in.
          </CardDescription>
        </CardHeader>
        <CardContent>
        <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request</TableHead>
                <TableHead className="hidden sm:table-cell">State</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Completed On</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
            {recentRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="font-medium">{request.title}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{request.state}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge className="text-xs" variant={getStatusVariant(request.status)}>
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {format(parseISO(request.auditTrail[request.auditTrail.length-1].timestamp), 'PPP')}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/requests/${request.id}`}>Details</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

    </div>
  );
}
