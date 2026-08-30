'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useToast } from '@/Frontend/hooks/use-toast';
import { fetchSiteSettings, updateSiteSettingsBulk } from '@/Backend/queries';
import { Save, Loader2, Globe, Shield, Link2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await fetchSiteSettings();
      const map: Record<string, unknown> = {};
      data.forEach((s) => { map[s.key] = s.value; });
      setSettings(map);
      setLoading(false);
    })();
  }, []);

  const getStr = (key: string) => typeof settings[key] === 'string' ? String(settings[key]).replace(/^"|"$/g, '') : '';

  const updateField = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (keys: string[]) => {
    setSaving(true);
    const updates = keys.map((k) => ({ key: k, value: settings[k] }));
    const { error } = await updateSiteSettingsBulk(updates);
    setSaving(false);
    if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); }
    else { toast({ title: 'Saved', description: 'Settings updated successfully.' }); }
  };

  if (loading) {
    return (
      <AdminShell title="Settings" description="Manage platform configuration and SEO">
        <div className="max-w-2xl space-y-6">
          {Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-6 space-y-4"><Skeleton className="h-6 w-48" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-24" /></CardContent></Card>)}
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell title="Settings" description="Manage platform configuration and SEO">
      <div className="max-w-2xl space-y-6">
        {/* Platform Settings */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4 text-slate-400" />Platform Settings</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div><Label>Site Name</Label><Input value={getStr('site_name')} onChange={(e) => updateField('site_name', e.target.value)} className="mt-1.5" /></div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><Label>Contact Email</Label><Input type="email" value={getStr('site_email')} onChange={(e) => updateField('site_email', e.target.value)} className="mt-1.5" /></div>
              <div><Label>Contact Phone</Label><Input value={getStr('site_phone')} onChange={(e) => updateField('site_phone', e.target.value)} className="mt-1.5" /></div>
            </div>
            <div><Label>Address</Label><Input value={getStr('site_address')} onChange={(e) => updateField('site_address', e.target.value)} className="mt-1.5" /></div>
            <Button onClick={() => handleSave(['site_name', 'site_email', 'site_phone', 'site_address'])} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Platform Settings
            </Button>
          </CardContent>
        </Card>

        {/* SEO Settings */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-slate-400" />SEO Configuration</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div><Label>Default Meta Title</Label><Input value={getStr('meta_title')} onChange={(e) => updateField('meta_title', e.target.value)} className="mt-1.5" /></div>
            <div><Label>Default Meta Description</Label><Textarea value={getStr('meta_description')} onChange={(e) => updateField('meta_description', e.target.value)} className="mt-1.5 min-h-[80px]" /></div>
            <div><Label>Meta Keywords</Label><Input value={getStr('meta_keywords')} onChange={(e) => updateField('meta_keywords', e.target.value)} className="mt-1.5" /></div>
            <Button onClick={() => handleSave(['meta_title', 'meta_description', 'meta_keywords'])} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save SEO
            </Button>
          </CardContent>
        </Card>

        {/* Social Links */}
        <Card className="shadow-soft">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Link2 className="h-4 w-4 text-slate-400" />Social Links</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: 'facebook_url', label: 'Facebook URL' },
              { key: 'twitter_url', label: 'Twitter / X URL' },
              { key: 'linkedin_url', label: 'LinkedIn URL' },
              { key: 'instagram_url', label: 'Instagram URL' },
            ].map((item) => (
              <div key={item.key}>
                <Label>{item.label}</Label>
                <Input value={getStr(item.key)} onChange={(e) => updateField(item.key, e.target.value)} placeholder="https://..." className="mt-1.5" />
              </div>
            ))}
            <Button onClick={() => handleSave(['facebook_url', 'twitter_url', 'linkedin_url', 'instagram_url'])} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Social Links
            </Button>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
