
'use client';
import { useAuth } from '@/hooks/use-auth';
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
import { USERS } from '@/lib/data';
import { Edit } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function UserManagementPage() {
  const { hasRole, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
        router.push('/');
        return;
    }
    if (!hasRole('Super Admin')) {
      router.push('/dashboard');
    }
  }, [hasRole, user, router]);

  if (!user || !hasRole('Super Admin')) {
    return (
        <div className="flex h-screen items-center justify-center">
            <p>Loading or unauthorized...</p>
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight">User Management</h1>
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            Manage user roles and state-wise permissions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Current Roles</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {USERS.filter(u => !u.roles.some(r => r.role === 'Super Admin')).map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="font-medium">{u.name}</div>
                    <div className="text-sm text-muted-foreground">{u.email}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                        {u.roles.map((r, index) => (
                            <Badge key={index} variant="secondary">
                                {r.role} {r.state ? `(${r.state})` : ''}
                            </Badge>
                        ))}
                        {u.roles.length === 0 && <Badge variant="outline">No Roles</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline">
                      <Edit className="mr-2 h-4 w-4" /> Edit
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
