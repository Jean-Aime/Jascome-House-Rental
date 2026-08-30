'use client';

import { useState, useEffect, useRef } from 'react';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Frontend/components/ui/select';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchDocuments, uploadDocument } from '@/Backend/queries';
import { FileText, Upload, Download, Eye, Loader2, X, FileCheck } from 'lucide-react';

interface DocItem {
  id: string;
  name: string;
  type: string;
  url: string;
  status: string;
  rejection_reason: string | null;
  created_at: string;
}

export default function DocumentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<DocItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const docs = await fetchDocuments(user.id);
      setDocuments(docs as DocItem[]);
      setLoading(false);
    })();
  }, [user]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Documents must be under 10MB.', variant: 'destructive' });
      return;
    }
    setSelectedFile(file);
    if (!docName) setDocName(file.name);
  };

  const handleUpload = async () => {
    if (!user || !selectedFile || !docName || !docType) {
      toast({ title: 'Missing fields', description: 'Please provide a name, type, and file.', variant: 'destructive' });
      return;
    }
    setUploading(true);
    const { error } = await uploadDocument(user.id, selectedFile, docName, docType);
    setUploading(false);
    if (error) {
      toast({ title: 'Upload failed', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Document uploaded', description: 'Your document has been submitted for verification.' });
      setUploadDialog(false);
      setSelectedFile(null);
      setDocName('');
      setDocType('');
      const docs = await fetchDocuments(user.id);
      setDocuments(docs as DocItem[]);
    }
  };

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const statusBadge = (status: string) => {
    if (status === 'approved') return <Badge className="bg-emerald-500">Approved</Badge>;
    if (status === 'rejected') return <Badge className="bg-rose-500">Rejected</Badge>;
    return <Badge variant="secondary" className="bg-amber-100 text-amber-700">Pending</Badge>;
  };

  return (
    <DashboardShell title="Documents" description="Manage your property documents and verification files" action={<Button className="hidden sm:flex" onClick={() => setUploadDialog(true)}><Upload className="mr-1.5 h-4 w-4" />Upload</Button>}>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-4 flex items-center gap-4"><Skeleton className="h-11 w-11 rounded-xl" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-64" /><Skeleton className="h-3 w-32" /></div></CardContent></Card>)}
        </div>
      ) : documents.length > 0 ? (
        <div className="space-y-3">
          {documents.map((doc) => (
            <Card key={doc.id} className="shadow-soft">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                      {doc.status === 'approved' ? <FileCheck className="h-5 w-5 text-emerald-500" /> : <FileText className="h-5 w-5 text-slate-500" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{doc.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{doc.type} - Uploaded {formatDate(doc.created_at)}</p>
                      {doc.rejection_reason && <p className="text-xs text-rose-500 mt-1">Rejected: {doc.rejection_reason}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {statusBadge(doc.status)}
                    <Button size="sm" variant="ghost" asChild><a href={doc.url} target="_blank" rel="noopener noreferrer"><Eye className="h-4 w-4" /></a></Button>
                    <Button size="sm" variant="ghost" asChild><a href={doc.url} download><Download className="h-4 w-4" /></a></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="shadow-soft">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-12 w-12 text-slate-300 dark:text-slate-700" />
            <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No documents uploaded</p>
            <p className="mt-1 text-sm text-slate-500">Upload property documents for verification.</p>
            <Button className="mt-6" onClick={() => setUploadDialog(true)}><Upload className="mr-1.5 h-4 w-4" />Upload Document</Button>
          </CardContent>
        </Card>
      )}

      <Dialog open={uploadDialog} onOpenChange={setUploadDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>Upload property documents for verification by our team.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label htmlFor="doc-name">Document Name</Label><Input id="doc-name" value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="e.g. Property Title Deed" className="mt-1.5" /></div>
            <div>
              <Label htmlFor="doc-type">Document Type</Label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="title_deed">Title Deed</SelectItem>
                  <SelectItem value="inspection_report">Inspection Report</SelectItem>
                  <SelectItem value="lease_agreement">Lease Agreement</SelectItem>
                  <SelectItem value="verification">Verification Document</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>File</Label>
              <div className="mt-1.5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-6 text-center cursor-pointer hover:border-accent transition-colors" onClick={() => fileInputRef.current?.click()}>
                {selectedFile ? (
                  <div className="flex items-center justify-center gap-2"><FileText className="h-5 w-5 text-accent" /><span className="text-sm font-medium">{selectedFile.name}</span><button type="button" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}><X className="h-4 w-4 text-slate-400" /></button></div>
                ) : (
                  <><Upload className="h-6 w-6 text-slate-400 mx-auto" /><p className="mt-2 text-sm text-slate-500">Click to select a file</p><p className="text-xs text-slate-400">PDF, DOC, JPG, PNG up to 10MB</p></>
                )}
                <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="hidden" onChange={handleFileSelect} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadDialog(false)}>Cancel</Button>
            <Button onClick={handleUpload} disabled={uploading || !selectedFile || !docName || !docType}>
              {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
