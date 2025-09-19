'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { USER_ROLES } from '@/lib/data';
import { useAuth } from '@/hooks/use-auth';
import { UserRole } from '@/types';
import { useState } from 'react';
import { Label } from '../ui/label';

export function LoginForm() {
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');
  const { login } = useAuth();

  const handleLogin = () => {
    if (selectedRole) {
      login(selectedRole);
    }
  };

  return (
    <div className="w-full">
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="role">Role</Label>
          <Select
            onValueChange={(value) => setSelectedRole(value as UserRole)}
            defaultValue={selectedRole}
          >
            <SelectTrigger id="role">
              <SelectValue placeholder="Select a role to sign in" />
            </SelectTrigger>
            <SelectContent>
              {USER_ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleLogin} className="w-full" disabled={!selectedRole}>
          Login
        </Button>
      </div>
    </div>
  );
}
