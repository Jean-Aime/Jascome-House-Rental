'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchAdminUsers, toggleUserSuspension } from '@/Backend/queries';
import { Search, ShieldCheck, Ban, CheckCircle2 } from 'lucide-react';

interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: string;
  avatar_url: string | null;
  verified: boolean;
  verification_status: string;
  created_at: string;
}

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await fetchAdminUsers(search || undefined, roleFilter);
      setUsers(data as User[]);
      setLoading(false);
    })();
  }, [search, roleFilter]);

  const handleSuspend = async (userId: string, currentRole: string) => {
    setActionLoading(userId);
    const { error } = await toggleUserSuspension(userId, currentRole);
    setActionLoading(null);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'User status updated.' });
      const data = await fetchAdminUsers(search || undefined, roleFilter);
      setUsers(data as User[]);
    }
  };

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <AdminShell title="Users" description="Manage all platform users">
      <div className="mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Search by name or email..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="buyer">Buyer</SelectItem>
            <SelectItem value="agent">Agent</SelectItem>
            <SelectItem value="developer">Developer</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="shadow-soft">
        <CardContent className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="p-4 flex items-center gap-4"><Skeleton className="h-10 w-10 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /></div><Skeleton className="h-6 w-16" /></div>)}
            </div>
          ) : users.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-500 shrink-0">{u.full_name?.[0]?.toUpperCase() ?? 'U'}</div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{u.full_name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{u.email} - Joined {formatDate(u.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {u.verified && <ShieldCheck className="h-4 w-4 text-blue-500" />}
                    <Badge variant="secondary" className="capitalize">{u.role}</Badge>
                    <Button size="sm" variant="ghost" onClick={() => handleSuspend(u.id, u.role)} disabled={actionLoading === u.id}>
                      {u.role === 'suspended' ? <><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Activate</> : <><Ban className="h-3.5 w-3.5 mr-1" />Suspend</>}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-8 text-sm text-slate-400 text-center">No users found.</p>
          )}
        </CardContent>
      </Card>
    </AdminShell>
  );
}
