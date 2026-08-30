'use client';

import { useState, useEffect } from 'react';
import { DeveloperShell } from '@/components/developer/developer-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { fetchProfile, updateProfileExtended, deleteAccount } from '@/queries';
import { supabase } from '@/supabase';
import { Loader2, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export default function DeveloperSettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [profile, setProfile] = useState<{ full_name: string; email: string; phone: string; bio: string; avatar_url: string; role: string } | null>(null);

  useEffect(() => { if (!user) return; (async () => { setLoading(true); const p = await fetchProfile(user.id); if (p) setProfile({ full_name: p.full_name ?? '', email: p.email ?? user.email ?? '', phone: p.phone ?? '', bio: p.bio ?? '', avatar_url: p.avatar_url ?? '', role: p.role ?? 'developer' }); setLoading(false); })(); }, [user]);

  const handleSave = async () => { if (!user || !profile) return; setSaving(true); const { error } = await updateProfileExtended(user.id, { full_name: profile.full_name, phone: profile.phone, bio: profile.bio }); setSaving(false); if (error) toast({ title: 'Error', description: error, variant: 'destructive' }); else toast({ title: 'Saved', description: 'Profile updated successfully.' }); };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (!file || !user) return; setUploadingAvatar(true); const ext = file.name.split('.').pop() ?? 'jpg'; const filePath = `avatars/${user.id}-${Date.now()}.${ext}`; const { error: uploadError } = await supabase.storage.from('property-images').upload(filePath, file, { cacheControl: '3600', upsert: true }); if (uploadError) { setUploadingAvatar(false); toast({ title: 'Upload failed', variant: 'destructive' }); return; } const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(filePath); await updateProfileExtended(user.id, { avatar_url: urlData.publicUrl }); setUploadingAvatar(false); setProfile((prev) => prev ? { ...prev, avatar_url: urlData.publicUrl } : prev); toast({ title: 'Photo updated' }); };

  if (loading) return <DeveloperShell title="Settings" description="Manage your account"><div className="max-w-2xl space-y-6"><Card className="shadow-soft"><CardContent className="p-6 space-y-5"><Skeleton className="h-20 w-20 rounded-full" /><div className="grid grid-cols-2 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div></CardContent></Card></div></DeveloperShell>;

  return (
    <DeveloperShell title="Settings" description="Manage your account and preferences">
      <div className="max-w-2xl space-y-6">
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Company Profile</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">{profile?.avatar_url ? <AvatarImage src={profile.avatar_url} /> : null}<AvatarFallback className="text-lg">{profile?.full_name?.[0]?.toUpperCase() ?? 'D'}</AvatarFallback></Avatar>
              <div><label className="cursor-pointer"><span className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent h-9 px-4">{uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Change Photo'}</span><input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleAvatarUpload} disabled={uploadingAvatar} /></label><p className="mt-1 text-xs text-slate-500">JPG, PNG up to 2MB</p></div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><Label>Company / Full Name</Label><Input value={profile?.full_name ?? ''} onChange={(e) => setProfile({ ...profile!, full_name: e.target.value })} className="mt-1.5" /></div>
              <div><Label>Phone</Label><Input value={profile?.phone ?? ''} onChange={(e) => setProfile({ ...profile!, phone: e.target.value })} placeholder="+250 7XX XXX XXX" className="mt-1.5" /></div>
            </div>
            <div><Label>Email</Label><Input value={profile?.email ?? ''} disabled className="mt-1.5 bg-slate-50 dark:bg-slate-800" /><p className="mt-1 text-xs text-slate-400">Contact support to change email.</p></div>
            <div><Label>Bio / Description</Label><Textarea value={profile?.bio ?? ''} onChange={(e) => setProfile({ ...profile!, bio: e.target.value })} placeholder="Describe your company..." className="mt-1.5 min-h-[80px]" /></div>
            <div><Label>Account Type</Label><Input value="Developer" disabled className="mt-1.5 bg-slate-50 dark:bg-slate-800" /></div>
            <Button onClick={handleSave} disabled={saving}>{saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Save Changes'}</Button>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-red-200 dark:border-red-800/50">
          <CardHeader><CardTitle className="text-base text-red-600 dark:text-red-400">Danger Zone</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Permanently delete your account and all associated data.</p>
            <Button variant="destructive" onClick={() => setDeleteDialog(true)}><Trash2 className="mr-2 h-4 w-4" />Delete Account</Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="text-red-600">Delete Account</DialogTitle><DialogDescription>This will permanently delete your account and all data.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setDeleteDialog(false)}>Cancel</Button><Button variant="destructive" onClick={async () => { if (!user) return; setDeleting(true); await deleteAccount(user.id); setDeleting(false); await supabase.auth.signOut(); window.location.href = '/'; }} disabled={deleting}>{deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}Delete</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </DeveloperShell>
  );
}
