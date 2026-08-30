'use client';
import { useState, useEffect, useRef } from 'react';
import { AgentShell } from '@/components/agent/agent-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { fetchProfile, fetchDocuments, submitVerification, uploadVerificationDocument } from '@/queries';
import { ShieldCheck, CheckCircle2, Clock, XCircle, Upload, Loader2, FileText, AlertCircle } from 'lucide-react';
interface ProfileData { verification_status: string; verification_rejection_reason: string | null; verified: boolean; }
interface Doc { id: string; name: string; type: string; url: string; status: string; created_at: string; }
export default function AgentVerificationPage() {
  const { user } = useAuth(); const { toast } = useToast(); const fileRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null); const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true); const [submitting, setSubmitting] = useState(false); const [uploading, setUploading] = useState(false);
  useEffect(() => { if (!user) return; (async () => { setLoading(true); const [p, d] = await Promise.all([fetchProfile(user.id), fetchDocuments(user.id)]); setProfile({ verification_status: p?.verification_status ?? 'unverified', verification_rejection_reason: p?.verification_rejection_reason ?? null, verified: p?.verified ?? false }); setDocs((d as Doc[]).filter((x) => x.type === 'verification')); setLoading(false); })(); }, [user]);
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f || !user) return; setUploading(true); await uploadVerificationDocument(user.id, f, f.name); setUploading(false); const d = await fetchDocuments(user.id); setDocs((d as Doc[]).filter((x) => x.type === 'verification')); toast({ title: 'Uploaded' }); if (fileRef.current) fileRef.current.value = ''; };
  const handleSubmit = async () => { if (!user || docs.length === 0) { toast({ title: 'Upload documents first', variant: 'destructive' }); return; } setSubmitting(true); const { error } = await submitVerification(user.id); setSubmitting(false); if (error) toast({ title: 'Error', variant: 'destructive' }); else { toast({ title: 'Submitted' }); setProfile({ ...profile!, verification_status: 'pending' }); } };
  const status = profile?.verification_status ?? 'unverified';
  if (loading) return <AgentShell title="Verification" description="Build trust with buyers"><div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-11 w-11 rounded-xl" /><Skeleton className="mt-4 h-4 w-48" /></CardContent></Card>)}</div></AgentShell>;
  return (
    <AgentShell title="Verification" description="Build trust with buyers and sellers">
      <Card className="shadow-soft mb-6"><CardContent className="p-6"><div className="flex items-center gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ${status === 'verified' ? 'bg-emerald-50' : status === 'pending' ? 'bg-amber-50' : 'bg-slate-100 dark:bg-slate-800'}`}>{status === 'verified' ? <CheckCircle2 className="h-6 w-6 text-emerald-500" /> : status === 'pending' ? <Clock className="h-6 w-6 text-amber-500" /> : <ShieldCheck className="h-6 w-6 text-slate-400" />}</div>
        <div className="flex-1"><h3 className="font-semibold text-slate-900 dark:text-white">{status === 'verified' ? 'Verified Agent' : status === 'pending' ? 'Under Review' : status === 'rejected' ? 'Rejected' : 'Not Verified'}</h3><p className="text-sm text-slate-500">{status === 'verified' ? 'You have the verified badge.' : status === 'pending' ? 'Review within 24 hours.' : 'Upload documents to get verified.'}</p>{status === 'rejected' && profile?.verification_rejection_reason && <div className="mt-2 flex items-start gap-2 rounded-lg bg-rose-50 p-3"><AlertCircle className="h-4 w-4 text-rose-500 shrink-0" /><p className="text-sm text-rose-600">{profile.verification_rejection_reason}</p></div>}</div>
        {status === 'verified' && <Badge className="bg-emerald-500"><CheckCircle2 className="mr-1 h-3 w-3" />Verified</Badge>}
      </div></CardContent></Card>
      <Card className="shadow-soft"><CardContent className="p-5"><div className="flex items-center justify-between">
        <div className="flex items-center gap-4"><Upload className="h-5 w-5 text-slate-400" /><div><h3 className="font-semibold text-slate-900 dark:text-white">Verification Documents</h3><p className="text-sm text-slate-500">Upload your agent license or national ID</p></div></div>
        <label className="cursor-pointer"><span className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent h-9 px-4">{uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Upload'}</span><input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleUpload} disabled={uploading} /></label>
      </div>
      {docs.length > 0 && <div className="mt-4 space-y-2">{docs.map((d) => <div key={d.id} className="flex items-center gap-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3"><FileText className="h-4 w-4 text-slate-400 shrink-0" /><span className="text-sm flex-1 truncate">{d.name}</span><Badge variant="secondary" className={d.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>{d.status}</Badge></div>)}</div>}
      <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-4"><Button onClick={handleSubmit} disabled={submitting || docs.length === 0 || status === 'pending'}>{submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}{status === 'pending' ? 'Pending Review' : status === 'verified' ? 'Verified' : 'Submit for Review'}</Button></div>
      </CardContent></Card>
    </AgentShell>
  );
}
