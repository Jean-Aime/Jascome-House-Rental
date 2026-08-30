'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/Frontend/components/ui/avatar';
import { useToast } from '@/Frontend/hooks/use-toast';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { fetchProfile, updateProfileExtended, deleteAccount } from '@/Backend/queries';
import { supabase } from '@/Backend/supabase';
import { CheckCircle2, AlertCircle, Loader2, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [profile, setProfile] = useState<{
    full_name: string;
    email: string;
    phone: string;
    bio: string;
    avatar_url: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const p = await fetchProfile(user.id);
      if (p) {
        setProfile({
          full_name: p.full_name ?? '',
          email: p.email ?? user.email ?? '',
          phone: p.phone ?? '',
          bio: p.bio ?? '',
          avatar_url: p.avatar_url ?? '',
          role: p.role ?? 'buyer',
        });
      }
      setLoading(false);
    })();
  }, [user]);

  const handleSave = async () => {
    if (!user || !profile) return;
    if (!profile.full_name.trim()) {
      toast({ title: 'Validation Error', description: 'Full name is required.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    const { error } = await updateProfileExtended(user.id, {
      full_name: profile.full_name,
      phone: profile.phone,
      bio: profile.bio,
    });
    setSaving(false);
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Saved', description: 'Your profile has been updated successfully.' });
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Avatar must be under 2MB.', variant: 'destructive' });
      return;
    }
    setUploadingAvatar(true);
    const ext = file.name.split('.').pop() ?? 'jpg';
    const filePath = `avatars/${user.id}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('property-images').upload(filePath, file, { cacheControl: '3600', upsert: true });
    if (uploadError) {
      setUploadingAvatar(false);
      toast({ title: 'Upload failed', description: uploadError.message, variant: 'destructive' });
      return;
    }
    const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(filePath);
    const avatarUrl = urlData.publicUrl;
    const { error: updateError } = await updateProfileExtended(user.id, { avatar_url: avatarUrl });
    setUploadingAvatar(false);
    if (updateError) {
      toast({ title: 'Error', description: updateError, variant: 'destructive' });
    } else {
      setProfile((prev) => prev ? { ...prev, avatar_url: avatarUrl } : prev);
      toast({ title: 'Photo updated', description: 'Your profile photo has been updated.' });
    }
  };

  if (loading) {
    return (
      <DashboardShell title="Settings" description="Manage your account and preferences">
        <div className="max-w-2xl space-y-6">
          <Card className="shadow-soft"><CardContent className="p-6 space-y-5"><Skeleton className="h-20 w-20 rounded-full" /><div className="grid grid-cols-2 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-24" /></CardContent></Card>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Settings" description="Manage your account and preferences">
      <div className="max-w-2xl space-y-6">
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Profile Information</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                {profile?.avatar_url ? <AvatarImage src={profile.avatar_url} alt={profile.full_name} /> : null}
                <AvatarFallback className="text-lg">{profile?.full_name?.[0]?.toUpperCase() ?? 'U'}</AvatarFallback>
              </Avatar>
              <div>
                <label className="cursor-pointer">
                  <span className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4">
                    {uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Change Photo'}
                  </span>
                  <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleAvatarUpload} disabled={uploadingAvatar} />
                </label>
                <p className="mt-1 text-xs text-slate-500">JPG, PNG up to 2MB</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={profile?.full_name ?? ''} onChange={(e) => setProfile({ ...profile!, full_name: e.target.value })} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={profile?.phone ?? ''} onChange={(e) => setProfile({ ...profile!, phone: e.target.value })} placeholder="+250 7XX XXX XXX" className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={profile?.email ?? ''} disabled className="mt-1.5 bg-slate-50 dark:bg-slate-800" />
              <p className="mt-1 text-xs text-slate-400">Email cannot be changed here. Please contact support.</p>
            </div>
            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={profile?.bio ?? ''} onChange={(e) => setProfile({ ...profile!, bio: e.target.value })} placeholder="Tell us about yourself..." className="mt-1.5 min-h-[80px]" />
            </div>
            <div>
              <Label htmlFor="role">Account Type</Label>
              <Input id="role" value={(profile?.role ?? 'buyer').charAt(0).toUpperCase() + (profile?.role ?? 'buyer').slice(1)} disabled className="mt-1.5 bg-slate-50 dark:bg-slate-800" />
              <p className="mt-1 text-xs text-slate-400">Contact admin to change your account type.</p>
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Save Changes'}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base">Security</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label htmlFor="current-password">Current Password</Label><Input id="current-password" type="password" className="mt-1.5" /></div>
            <div><Label htmlFor="new-password">New Password</Label><Input id="new-password" type="password" className="mt-1.5" /></div>
            <Button variant="outline" onClick={() => toast({ title: 'Not implemented', description: 'Password change requires email re-authentication.' })}>Change Password</Button>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-red-200 dark:border-red-800/50">
          <CardHeader><CardTitle className="text-base text-red-600 dark:text-red-400">Danger Zone</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <Button variant="destructive" onClick={() => setDeleteDialog(true)}>
              <Trash2 className="mr-2 h-4 w-4" />Delete Account
            </Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 dark:text-red-400">Delete Account</DialogTitle>
            <DialogDescription>
              This will permanently delete your account and all associated data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Are you sure you want to delete your account? All your properties, messages, and data will be permanently removed.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={async () => {
              if (!user) return;
              setDeleting(true);
              const { error } = await deleteAccount(user.id);
              setDeleting(false);
              if (error) {
                toast({ title: 'Error', description: error, variant: 'destructive' });
              } else {
                toast({ title: 'Account deleted', description: 'Your account has been permanently deleted.' });
                await supabase.auth.signOut();
                window.location.href = '/';
              }
            }} disabled={deleting}>
              {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              {deleting ? 'Deleting...' : 'Yes, Delete My Account'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
