'use client';

import { useState } from 'react';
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
import { Button } from '@/components/ui/button';
import { REQUESTS, USERS } from '@/lib/data';
import { Request, User } from '@/types';
import { format, parseISO } from 'date-fns';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import NewRequestDialog from '../requests/new-request-dialog';

type FilterType = 'all' | 'approvals' | 'allocations';

export default function UnifiedDashboard() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<FilterType>('all');

  if (!user) return null;

  const findUserName = (userId: string) => USERS.find(u => u.id === userId)?.name ?? 'N/A';

  const myTasks = REQUESTS.filter(r => r.currentAssigneeId === user.id);

  const filteredTasks = myTasks.filter(task => {
    if (filter === 'all') return true;
    if (filter === 'approvals') return task.flowDirection === 'up';
    if (filter === 'allocations') return task.flowDirection === 'down';
    return false;
  });

  const getStatusVariant = (status: Request['status']) => {
    switch (status) {
      case 'Completed':
        return 'default';
      case 'Rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getFlowVariant = (flow: Request['flowDirection']) => {
    switch (flow) {
        case 'up': return 'default';
        case 'down': return 'secondary';
        default: return 'outline';
    }
  }

  const renderTaskList = (tasks: Request[]) => {
    return (
        <Table>
            <TableHeader>
            <TableRow>
                <TableHead>Request</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="hidden sm:table-cell">Assigned By</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Due Date</TableHead>
                <TableHead className="text-right"></TableHead>
            </TableRow>
            </TableHeader>
            <TableBody>
            {tasks.length > 0 ? (
                tasks.map((request) => (
                <TableRow key={request.id}>
                    <TableCell>
                    <div className="font-medium">{request.title}</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                        {request.state} - {request.division}
                    </div>
                    </TableCell>
                     <TableCell>
                        <Badge variant={getFlowVariant(request.flowDirection)}>
                            {request.flowDirection === 'up' ? 'Approval Required' : 'Allocated Task'}
                        </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                        {findUserName(request.assignedBy)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                    <Badge
                        className="text-xs"
                        variant={getStatusVariant(request.status)}
                    >
                        {request.status}
                    </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                    {format(parseISO(request.dueDate), 'PPP')}
                    </TableCell>
                    <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/requests/${request.id}`}>
                        View Details
                        </Link>
                    </Button>
                    </TableCell>
                </TableRow>
                ))
            ) : (
                <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                    No tasks found for this filter.
                </TableCell>
                </TableRow>
            )}
            </TableBody>
        </Table>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle>My Tasks</CardTitle>
                <CardDescription>
                A unified view of all your pending approvals and allocated tasks.
                </CardDescription>
            </div>
            {user.role === 'CEO NITI' && <NewRequestDialog />}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterType)}>
          <TabsList className="grid w-full grid-cols-3 md:w-fit">
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="approvals">Approvals</TabsTrigger>
            <TabsTrigger value="allocations">Allocations</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            {renderTaskList(filteredTasks)}
          </TabsContent>
          <TabsContent value="approvals">
            {renderTaskList(filteredTasks)}
          </TabsContent>
          <TabsContent value="allocations">
            {renderTaskList(filteredTasks)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
