'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Frontend/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchAdminVerifications, approveDocument, rejectDocument, approveUserVerification, rejectUserVerification } from '@/Backend/queries';
import { CheckCircle2, XCircle, FileText, User, Loader2 } from 'lucide-react';

export default function AdminVerificationPage() {
  const { toast } = useToast();
  const [data, setData] = useState<{ documents: Array<{ id: string; user_id: string; name: string; type: string; url: string; status: string; created_at: string; userProfile?: { full_name: string; email: string } }>; profiles: Array<{ id: string; full_name: string; email: string; role: string; avatar_url: string | null; verification_status: string; verification_submitted_at: string | null; verification_rejection_reason: string | null }> }>({ documents: [], profiles: [] });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectDialog, setRejectDialog] = useState<{ type: 'document' | 'user'; id: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      const v = await fetchAdminVerifications();
      setData(v as typeof data);
      setLoading(false);
    })();
  }, []);

  const handleApproveDoc = async (docId: string) => {
    setActionLoading(docId);
    const { error } = await approveDocument(docId);
    setActionLoading(null);
    if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); return; }
    toast({ title: 'Approved', description: 'Document approved.' });
    const v = await fetchAdminVerifications();
    setData(v as typeof data);
  };

  const handleRejectDoc = async () => {
    if (!rejectDialog || !rejectReason.trim()) return;
    setActionLoading(rejectDialog.id);
    const { error } = rejectDialog.type === 'document'
      ? await rejectDocument(rejectDialog.id, rejectReason)
      : await rejectUserVerification(rejectDialog.id, rejectReason);
    setActionLoading(null);
    if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); return; }
    toast({ title: 'Rejected', description: 'Verification rejected with reason.' });
    setRejectDialog(null);
    setRejectReason('');
    const v = await fetchAdminVerifications();
    setData(v as typeof data);
  };

  const handleApproveUser = async (userId: string) => {
    setActionLoading(userId);
    const { error } = await approveUserVerification(userId);
    setActionLoading(null);
    if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); return; }
    toast({ title: 'Approved', description: 'User verification approved.' });
    const v = await fetchAdminVerifications();
    setData(v as typeof data);
  };

  const formatDate = (dateStr: string | null) => dateStr ? new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';

  return (
    <AdminShell title="Verification" description="Review and approve user verifications and documents">
      <Tabs defaultValue="documents">
        <TabsList className="mb-6">
          <TabsTrigger value="documents"><FileText className="mr-1.5 h-4 w-4" />Documents ({data.documents.length})</TabsTrigger>
          <TabsTrigger value="users"><User className="mr-1.5 h-4 w-4" />User Verification ({data.profiles.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="documents">
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4"><Skeleton className="h-4 w-48" /><Skeleton className="mt-2 h-3 w-32" /></CardContent></Card>)}</div>
          ) : data.documents.length > 0 ? (
            <div className="space-y-3">
              {data.documents.map((doc) => (
                <Card key={doc.id} className="shadow-soft">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800"><FileText className="h-5 w-5 text-slate-500" /></div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{doc.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{doc.userProfile?.full_name ?? 'Unknown'} - {doc.userProfile?.email ?? ''}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{doc.type} - {formatDate(doc.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button size="sm" variant="outline" asChild><a href={doc.url} target="_blank" rel="noopener noreferrer">View</a></Button>
                        <Button size="sm" onClick={() => handleApproveDoc(doc.id)} disabled={actionLoading === doc.id}><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => setRejectDialog({ type: 'document', id: doc.id })}><XCircle className="h-3.5 w-3.5 mr-1" />Reject</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : <Card className="shadow-soft"><CardContent className="p-8 text-center text-sm text-slate-400">No pending documents.</CardContent></Card>}
        </TabsContent>

        <TabsContent value="users">
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4"><Skeleton className="h-4 w-48" /><Skeleton className="mt-2 h-3 w-32" /></CardContent></Card>)}</div>
          ) : data.profiles.length > 0 ? (
            <div className="space-y-3">
              {data.profiles.map((p) => (
                <Card key={p.id} className="shadow-soft">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-500">{p.full_name?.[0]?.toUpperCase()}</div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.full_name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{p.email}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{p.role} - Submitted {formatDate(p.verification_submitted_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button size="sm" onClick={() => handleApproveUser(p.id)} disabled={actionLoading === p.id}><CheckCircle2 className="h-3.5 w-3.5 mr-1" />Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => setRejectDialog({ type: 'user', id: p.id })}><XCircle className="h-3.5 w-3.5 mr-1" />Reject</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : <Card className="shadow-soft"><CardContent className="p-8 text-center text-sm text-slate-400">No pending user verifications.</CardContent></Card>}
        </TabsContent>
      </Tabs>

      <Dialog open={!!rejectDialog} onOpenChange={(open) => { if (!open) { setRejectDialog(null); setRejectReason(''); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject {rejectDialog?.type === 'document' ? 'Document' : 'Verification'}</DialogTitle>
            <DialogDescription>Please provide a reason for rejection. This will be visible to the user.</DialogDescription>
          </DialogHeader>
          <div className="py-4"><Label htmlFor="reason">Reason</Label><Textarea id="reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="e.g. Document is blurry, please upload a clearer copy." className="mt-1.5 min-h-[80px]" /></div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRejectDialog(null); setRejectReason(''); }}>Cancel</Button>
            <Button variant="destructive" onClick={handleRejectDoc} disabled={!rejectReason.trim() || actionLoading !== null}>{actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reject'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
