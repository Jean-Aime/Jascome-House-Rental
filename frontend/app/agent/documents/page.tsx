'use client';
import { useState, useEffect, useRef } from 'react';
import { AgentShell } from '@/components/agent/agent-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { fetchDocuments, uploadDocument } from '@/queries';
import { FileText, Upload, Download, Eye, Loader2, X, FileCheck } from 'lucide-react';
interface Doc { id: string; name: string; type: string; url: string; status: string; rejection_reason: string | null; created_at: string; }
export default function AgentDocumentsPage() {
  const { user } = useAuth(); const { toast } = useToast(); const fileRef = useRef<HTMLInputElement>(null);
  const [docs, setDocs] = useState<Doc[]>([]); const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(false); const [uploading, setUploading] = useState(false);
  const [name, setName] = useState(''); const [type, setType] = useState(''); const [file, setFile] = useState<File | null>(null);
  useEffect(() => { if (!user) return; (async () => { setLoading(true); const d = await fetchDocuments(user.id); setDocs(d as Doc[]); setLoading(false); })(); }, [user]);
  const handleUpload = async () => { if (!user || !file || !name || !type) { toast({ title: 'Missing fields', variant: 'destructive' }); return; } setUploading(true); const { error } = await uploadDocument(user.id, file, name, type); setUploading(false); if (error) { toast({ title: 'Upload failed', description: error, variant: 'destructive' }); } else { toast({ title: 'Uploaded' }); setDialog(false); setFile(null); setName(''); setType(''); const d = await fetchDocuments(user.id); setDocs(d as Doc[]); } };
  const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const badge = (s: string) => s === 'approved' ? <Badge className="bg-emerald-500">Approved</Badge> : s === 'rejected' ? <Badge className="bg-rose-500">Rejected</Badge> : <Badge variant="secondary" className="bg-amber-100 text-amber-700">Pending</Badge>;
  return (
    <AgentShell title="Documents" description="Manage property documents" action={<Button className="hidden sm:flex" onClick={() => setDialog(true)}><Upload className="mr-1.5 h-4 w-4" />Upload</Button>}>
      {loading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4 flex items-center gap-4"><Skeleton className="h-11 w-11 rounded-xl" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-64" /></div></CardContent></Card>)}</div>
      : docs.length > 0 ? <div className="space-y-3">{docs.map((doc) => (
        <Card key={doc.id} className="shadow-soft"><CardContent className="p-4"><div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">{doc.status === 'approved' ? <FileCheck className="h-5 w-5 text-emerald-500" /> : <FileText className="h-5 w-5 text-slate-500" />}</div><div className="min-w-0"><p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{doc.name}</p><p className="text-xs text-slate-500">{doc.type} · {fmtDate(doc.created_at)}</p>{doc.rejection_reason && <p className="text-xs text-rose-500 mt-1">{doc.rejection_reason}</p>}</div></div>
          <div className="flex items-center gap-2 shrink-0">{badge(doc.status)}<Button size="sm" variant="ghost" asChild><a href={doc.url} target="_blank"><Eye className="h-4 w-4" /></a></Button></div>
        </div></CardContent></Card>
      ))}</div>
      : <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16 text-center"><FileText className="h-12 w-12 text-slate-300 dark:text-slate-700" /><p className="mt-4 text-sm font-medium">No documents yet</p><Button className="mt-6" onClick={() => setDialog(true)}>Upload</Button></CardContent></Card>}
      <Dialog open={dialog} onOpenChange={setDialog}><DialogContent>
        <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Document name" className="mt-1.5" /></div>
          <div><Label>Type</Label><Select value={type} onValueChange={setType}><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="title_deed">Title Deed</SelectItem><SelectItem value="verification">Verification</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div>
          <div><Label>File</Label><div className="mt-1.5 rounded-xl border-2 border-dashed border-slate-200 p-6 text-center cursor-pointer hover:border-accent" onClick={() => fileRef.current?.click()}>{file ? <div className="flex items-center justify-center gap-2"><FileText className="h-5 w-5 text-accent" /><span className="text-sm font-medium">{file.name}</span><button onClick={(e) => { e.stopPropagation(); setFile(null); }}><X className="h-4 w-4 text-slate-400" /></button></div> : <><Upload className="h-6 w-6 text-slate-400 mx-auto" /><p className="mt-2 text-sm text-slate-500">Click to select</p></>}<input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); if (!name) setName(f.name); } }} /></div></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => setDialog(false)}>Cancel</Button><Button onClick={handleUpload} disabled={uploading || !file || !name || !type}>{uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Upload</Button></DialogFooter>
      </DialogContent></Dialog>
    </AgentShell>
  );
}
