'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchContactsPaginated, updateContactStatus } from '@/Backend/queries';
import { Pagination } from '@/Frontend/components/ui/pagination';
import { Mail, Phone, Clock, CheckCircle2, Archive, Loader2, MessageSquare } from 'lucide-react';

interface ContactRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  replied_at: string | null;
  created_at: string;
}

const statusColors: Record<string, string> = {
  new: 'bg-blue-500',
  read: 'bg-amber-500',
  replied: 'bg-emerald-500',
  archived: 'bg-slate-400',
};

export default function AdminContactsPage() {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const loadContacts = async () => {
    setLoading(true);
    const { contacts: data, totalPages: tp, total: t } = await fetchContactsPaginated({
      status: statusFilter || undefined,
      page,
      pageSize: PAGE_SIZE,
    });
    setContacts(data as ContactRow[]);
    setTotalPages(tp);
    setTotal(t);
    setLoading(false);
  };

  useEffect(() => { setPage(1); }, [statusFilter]);
  useEffect(() => { loadContacts(); }, [page, statusFilter]);

  const handleStatusUpdate = async (contactId: string, newStatus: string) => {
    setUpdating(contactId);
    const { error } = await updateContactStatus(contactId, newStatus);
    setUpdating(null);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Updated', description: `Contact marked as ${newStatus}.` });
      loadContacts();
    }
  };

  return (
    <AdminShell title="Contacts" description="Manage contact form submissions">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">{total} total submissions</p>
          <Select value={statusFilter || 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="read">Read</SelectItem>
              <SelectItem value="replied">Replied</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="shadow-soft"><CardContent className="p-6 space-y-3">
                <Skeleton className="h-5 w-48" /><Skeleton className="h-4 w-32" /><Skeleton className="h-16 w-full" />
              </CardContent></Card>
            ))}
          </div>
        ) : contacts.length === 0 ? (
          <Card className="shadow-soft"><CardContent className="p-12 text-center">
            <MessageSquare className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="mt-4 text-sm text-slate-500">No contact submissions found.</p>
          </CardContent></Card>
        ) : (
          <>
            <div className="space-y-4">
              {contacts.map((contact) => (
                <Card key={contact.id} className="shadow-soft">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-slate-900 dark:text-white">{contact.subject}</h3>
                          <Badge className={`${statusColors[contact.status] ?? 'bg-slate-400'} text-white text-xs`}>
                            {contact.status}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mb-3">
                          <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{contact.name} &lt;{contact.email}&gt;</span>
                          {contact.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{contact.phone}</span>}
                          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{new Date(contact.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{contact.message}</p>
                        {contact.replied_at && (
                          <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />Replied on {new Date(contact.replied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {updating === contact.id ? (
                          <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                        ) : (
                          <>
                            {contact.status === 'new' && (
                              <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(contact.id, 'read')}>
                                Mark Read
                              </Button>
                            )}
                            {contact.status !== 'replied' && contact.status !== 'archived' && (
                              <Button size="sm" variant="outline" onClick={() => handleStatusUpdate(contact.id, 'replied')}>
                                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />Replied
                              </Button>
                            )}
                            {contact.status !== 'archived' && (
                              <Button size="sm" variant="ghost" onClick={() => handleStatusUpdate(contact.id, 'archived')}>
                                <Archive className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {totalPages > 1 && (
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} className="mt-6" />
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}
