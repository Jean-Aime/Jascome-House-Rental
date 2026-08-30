'use client';
import { useState, useEffect } from 'react';
import { AgentShell } from '@/components/agent/agent-shell';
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
export default function AgentSettingsPage() {
  const { user } = useAuth(); const { toast } = useToast();
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false); const [deleting, setDeleting] = useState(false);
  const [profile, setProfile] = useState<{ full_name: string; email: string; phone: string; bio: string; avatar_url: string; role: string } | null>(null);
  useEffect(() => { if (!user) return; (async () => { setLoading(true); const p = await fetchProfile(user.id); if (p) setProfile({ full_name: p.full_name ?? '', email: p.email ?? user.email ?? '', phone: p.phone ?? '', bio: p.bio ?? '', avatar_url: p.avatar_url ?? '', role: p.role ?? 'agent' }); setLoading(false); })(); }, [user]);
  const handleSave = async () => { if (!user || !profile) return; setSaving(true); const { error } = await updateProfileExtended(user.id, { full_name: profile.full_name, phone: profile.phone, bio: profile.bio }); setSaving(false); error ? toast({ title: 'Error', description: error, variant: 'destructive' }) : toast({ title: 'Saved' }); };
  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f || !user) return; setUploadingAvatar(true); const ext = f.name.split('.').pop() ?? 'jpg'; const path = `avatars/${user.id}-${Date.now()}.${ext}`; const { error } = await supabase.storage.from('property-images').upload(path, f, { cacheControl: '3600', upsert: true }); if (error) { setUploadingAvatar(false); toast({ title: 'Upload failed', variant: 'destructive' }); return; } const { data } = supabase.storage.from('property-images').getPublicUrl(path); await updateProfileExtended(user.id, { avatar_url: data.publicUrl }); setUploadingAvatar(false); setProfile((p) => p ? { ...p, avatar_url: data.publicUrl } : p); toast({ title: 'Photo updated' }); };
  if (loading) return <AgentShell title="Settings" description="Manage your account"><div className="max-w-2xl space-y-6"><Card className="shadow-soft"><CardContent className="p-6 space-y-5"><Skeleton className="h-20 w-20 rounded-full" /><Skeleton className="h-10 w-full" /></CardContent></Card></div></AgentShell>;
  return (
    <AgentShell title="Settings" description="Manage your account and preferences">
      <div className="max-w-2xl space-y-6">
        <Card className="shadow-soft"><CardHeader><CardTitle className="text-base">Agent Profile</CardTitle></CardHeader><CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">{profile?.avatar_url ? <AvatarImage src={profile.avatar_url} /> : null}<AvatarFallback className="text-lg">{profile?.full_name?.[0]?.toUpperCase() ?? 'A'}</AvatarFallback></Avatar>
            <div><label className="cursor-pointer"><span className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent h-9 px-4">{uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Change Photo'}</span><input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleAvatar} disabled={uploadingAvatar} /></label><p className="mt-1 text-xs text-slate-500">JPG, PNG up to 2MB</p></div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label>Full Name</Label><Input value={profile?.full_name ?? ''} onChange={(e) => setProfile({ ...profile!, full_name: e.target.value })} className="mt-1.5" /></div>
            <div><Label>Phone</Label><Input value={profile?.phone ?? ''} onChange={(e) => setProfile({ ...profile!, phone: e.target.value })} placeholder="+250 7XX XXX XXX" className="mt-1.5" /></div>
          </div>
          <div><Label>Email</Label><Input value={profile?.email ?? ''} disabled className="mt-1.5 bg-slate-50 dark:bg-slate-800" /></div>
          <div><Label>Bio</Label><Textarea value={profile?.bio ?? ''} onChange={(e) => setProfile({ ...profile!, bio: e.target.value })} placeholder="Tell buyers about your experience..." className="mt-1.5 min-h-[80px]" /></div>
          <Button onClick={handleSave} disabled={saving}>{saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Save Changes'}</Button>
        </CardContent></Card>
        <Card className="shadow-soft border-red-200 dark:border-red-800/50"><CardHeader><CardTitle className="text-base text-red-600">Danger Zone</CardTitle></CardHeader><CardContent>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Permanently delete your account and all data.</p>
          <Button variant="destructive" onClick={() => setDeleteDialog(true)}><Trash2 className="mr-2 h-4 w-4" />Delete Account</Button>
        </CardContent></Card>
      </div>
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle className="text-red-600">Delete Account</DialogTitle><DialogDescription>Permanent. Cannot be undone.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setDeleteDialog(false)}>Cancel</Button><Button variant="destructive" onClick={async () => { if (!user) return; setDeleting(true); await deleteAccount(user.id); setDeleting(false); await supabase.auth.signOut(); window.location.href = '/'; }} disabled={deleting}>{deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}Delete</Button></DialogFooter></DialogContent></Dialog>
    </AgentShell>
  );
}
