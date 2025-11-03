
'use client';

import { useState, useMemo } from 'react';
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
import { Request, User, UserRoleAssignment } from '@/types';
import { format, parseISO } from 'date-fns';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import NewRequestDialog from '../requests/new-request-dialog';

type FilterType = 'all' | 'approvals' | 'allocations';

export default function UnifiedDashboard() {
  const { user, hasRole } = useAuth();
  const [taskFilter, setTaskFilter] = useState<FilterType>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const userStates = useMemo(() => {
    if (!user) return [];
    const states = user.roles
      .map(r => r.state)
      .filter((s): s is string => !!s);
    return ['all', ...Array.from(new Set(states))];
  }, [user]);

  const userRoles = useMemo(() => {
    if (!user) return [];
    const roles = user.roles.map(r => r.role);
    return ['all', ...Array.from(new Set(roles))];
  }, [user]);

  const findUserName = (userId: string) =>
    USERS.find(u => u.id === userId)?.name ?? 'N/A';

  const myTasks = useMemo(() => {
    if (!user) return [];
    
    return REQUESTS.filter(r => {
        const isAssignee = r.currentAssigneeId === user.id;

        // Super Admin and CEO NITI can see all requests if no filter is applied
        if ((hasRole('Super Admin') || hasRole('CEO NITI')) && stateFilter === 'all' && roleFilter === 'all') {
             return true;
        }

        const userRoleAssignments = user.roles;
        const matchesRoleAndState = userRoleAssignments.some(assignment => {
            const roleMatch = roleFilter === 'all' || assignment.role === roleFilter;
            const stateMatch = stateFilter === 'all' || assignment.state === r.state;
            return roleMatch && stateMatch && isAssignee;
        });
        
        return matchesRoleAndState;
    });

  }, [user, stateFilter, roleFilter, hasRole]);

  const filteredTasks = useMemo(() => {
    return myTasks.filter(task => {
        if (taskFilter === 'all') return true;
        if (taskFilter === 'approvals') return task.flowDirection === 'up';
        if (taskFilter === 'allocations') return task.flowDirection === 'down';
        return true;
    });
  }, [myTasks, taskFilter]);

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
    return flow === 'up' ? 'default' : 'secondary';
  };

  const renderTaskList = (tasks: Request[]) => (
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
          tasks.map(request => (
            <TableRow key={request.id}>
              <TableCell>
                <div className="font-medium">{request.title}</div>
                <div className="hidden text-sm text-muted-foreground md:inline">
                  {request.state} - {request.division}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={getFlowVariant(request.flowDirection)}>
                  {request.flowDirection === 'up'
                    ? 'Approval Required'
                    : 'Allocated Task'}
                </Badge>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {findUserName(request.assignedBy)}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <Badge className="text-xs" variant={getStatusVariant(request.status)}>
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
              No tasks found for the selected filters.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );

  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>My Tasks</CardTitle>
            <CardDescription>
              A unified view of all your pending approvals and allocated tasks.
            </CardDescription>
          </div>
          {hasRole('CEO NITI') && <NewRequestDialog />}
        </div>
        <div className="flex flex-col md:flex-row gap-4 pt-4">
          <div className="flex-1">
            <Select value={taskFilter} onValueChange={value => setTaskFilter(value as FilterType)}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Task Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Task Types</SelectItem>
                <SelectItem value="approvals">Approval Requests</SelectItem>
                <SelectItem value="allocations">Allocated Tasks</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <Select value={stateFilter} onValueChange={setStateFilter} disabled={userStates.length <= 1}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by State" />
              </SelectTrigger>
              <SelectContent>
                {userStates.map(state => (
                  <SelectItem key={state} value={state}>
                    {state === 'all' ? 'All States' : state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <Select value={roleFilter} onValueChange={setRoleFilter} disabled={userRoles.length <= 1}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Role" />
              </SelectTrigger>
              <SelectContent>
                {userRoles.map(role => (
                  <SelectItem key={role} value={role}>
                    {role === 'all' ? 'All Roles' : role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>{renderTaskList(filteredTasks)}</CardContent>
    </Card>
  );
}
