'use client';

import { useState, useEffect, useRef } from 'react';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Badge } from '@/Frontend/components/ui/badge';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchProfile, fetchDocuments, submitVerification, uploadVerificationDocument } from '@/Backend/queries';
import { ShieldCheck, CheckCircle2, Clock, XCircle, Upload, Loader2, FileText, AlertCircle } from 'lucide-react';

interface DocItem {
  id: string;
  name: string;
  type: string;
  url: string;
  status: string;
  created_at: string;
}

interface ProfileData {
  verification_status: string;
  verification_submitted_at: string | null;
  verification_rejection_reason: string | null;
  verified: boolean;
}

export default function VerificationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [documents, setDocuments] = useState<DocItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [p, docs] = await Promise.all([
        fetchProfile(user.id),
        fetchDocuments(user.id),
      ]);
      setProfile({
        verification_status: p?.verification_status ?? 'unverified',
        verification_submitted_at: p?.verification_submitted_at ?? null,
        verification_rejection_reason: p?.verification_rejection_reason ?? null,
        verified: p?.verified ?? false,
      });
      setDocuments((docs as DocItem[]).filter((d) => d.type === 'verification'));
      setLoading(false);
    })();
  }, [user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Documents must be under 10MB.', variant: 'destructive' });
      return;
    }
    setUploading(true);
    const { error } = await uploadVerificationDocument(user.id, file, file.name);
    setUploading(false);
    if (error) {
      toast({ title: 'Upload failed', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Document uploaded', description: 'Your verification document has been uploaded.' });
      const docs = await fetchDocuments(user.id);
      setDocuments((docs as DocItem[]).filter((d) => d.type === 'verification'));
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmitVerification = async () => {
    if (!user) return;
    if (documents.length === 0) {
      toast({ title: 'Documents required', description: 'Please upload at least one verification document before submitting.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    const { error } = await submitVerification(user.id);
    setSubmitting(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Verification submitted', description: 'Your verification request has been submitted. Our team will review it within 24 hours.' });
      setProfile({
        ...profile!,
        verification_status: 'pending',
        verification_submitted_at: new Date().toISOString(),
      });
    }
  };

  const status = profile?.verification_status ?? 'unverified';

  if (loading) {
    return (
      <DashboardShell title="Verification" description="Complete verification to build trust with buyers">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-11 w-11 rounded-xl" /><div className="mt-4 space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-32" /></div></CardContent></Card>)}
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Verification" description="Complete verification to build trust with buyers">
      {/* Status Banner */}
      <Card className="shadow-soft mb-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ${
              status === 'verified' ? 'bg-emerald-50 dark:bg-emerald-500/10' :
              status === 'pending' ? 'bg-amber-50 dark:bg-amber-500/10' :
              status === 'rejected' ? 'bg-rose-50 dark:bg-rose-500/10' :
              'bg-slate-100 dark:bg-slate-800'
            }`}>
              {status === 'verified' ? <CheckCircle2 className="h-6 w-6 text-emerald-500" /> :
               status === 'pending' ? <Clock className="h-6 w-6 text-amber-500" /> :
               status === 'rejected' ? <XCircle className="h-6 w-6 text-rose-500" /> :
               <ShieldCheck className="h-6 w-6 text-slate-400" />}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                {status === 'verified' ? 'Verified Account' :
                 status === 'pending' ? 'Verification Under Review' :
                 status === 'rejected' ? 'Verification Rejected' :
                 'Not Verified'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {status === 'verified' ? 'Your account is verified. You have the verified badge on your profile and listings.' :
                 status === 'pending' ? 'Your verification is being reviewed by our team. This usually takes 24 hours.' :
                 status === 'rejected' ? 'Your verification was rejected. Please review the reason below and resubmit.' :
                 'Upload your verification documents and submit for review to get the verified badge.'}
              </p>
              {status === 'rejected' && profile?.verification_rejection_reason && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 p-3">
                  <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-rose-600">{profile.verification_rejection_reason}</p>
                </div>
              )}
            </div>
            {status === 'verified' && <Badge className="bg-emerald-500"><CheckCircle2 className="mr-1 h-3 w-3" />Verified</Badge>}
          </div>
        </CardContent>
      </Card>

      {/* Verification Steps */}
      <div className="grid grid-cols-1 gap-4">
        <Card className="shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${documents.length > 0 ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {documents.length > 0 ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Upload className="h-5 w-5 text-slate-400" />}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Upload Verification Documents</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Upload your national ID, passport, or agent license</p>
                </div>
              </div>
              <div className="shrink-0">
                <label className="cursor-pointer">
                  <span className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-input bg-background hover:bg-accent h-9 px-4">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Upload className="mr-1.5 h-3.5 w-3.5" />Upload</>}
                  </span>
                  <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                </label>
              </div>
            </div>
            {documents.length > 0 && (
              <div className="mt-4 space-y-2">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3">
                    <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="text-sm text-slate-700 dark:text-slate-300 flex-1 truncate">{doc.name}</span>
                    <Badge variant="secondary" className={doc.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : doc.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}>{doc.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${status === 'pending' || status === 'verified' ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {status === 'pending' || status === 'verified' ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Clock className="h-5 w-5 text-slate-400" />}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Submit for Review</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Our team will review your documents within 24 hours</p>
                </div>
              </div>
              <div className="shrink-0">
                {status === 'unverified' || status === 'rejected' ? (
                  <Button size="sm" onClick={handleSubmitVerification} disabled={submitting || documents.length === 0}>
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit'}
                  </Button>
                ) : status === 'pending' ? (
                  <Badge variant="secondary" className="bg-amber-100 text-amber-700">Pending Review</Badge>
                ) : (
                  <Badge className="bg-emerald-500"><CheckCircle2 className="mr-1 h-3 w-3" />Verified</Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
