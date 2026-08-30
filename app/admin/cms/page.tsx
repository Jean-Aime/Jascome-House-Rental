'use client';

import { useState, useEffect } from 'react';
import { AdminShell } from '@/Frontend/components/admin/admin-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/Frontend/components/ui/card';
import { Button } from '@/Frontend/components/ui/button';
import { Input } from '@/Frontend/components/ui/input';
import { Label } from '@/Frontend/components/ui/label';
import { Textarea } from '@/Frontend/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Frontend/components/ui/tabs';
import { Badge } from '@/Frontend/components/ui/badge';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/Frontend/components/ui/dialog';
import { useToast } from '@/Frontend/hooks/use-toast';
import { useAuth } from '@/Frontend/contexts/auth-context';
import {
  fetchAllBlogPosts, createBlogPost, updateBlogPost, deleteBlogPost,
  fetchAllFaqs, createFaq, updateFaq, deleteFaq,
  createTestimonial, deleteTestimonial,
  fetchSiteSettings, updateSiteSettingsBulk,
} from '@/Backend/queries';
import { supabase } from '@/Backend/supabase';
import {
  Image as ImageIcon, FileText, HelpCircle, Star, Search, Plus,
  Trash2, Pencil, Loader2, Save, Eye, EyeOff,
} from 'lucide-react';

// ─── BLOG TAB ────────────────────────────────────────────────────────────────
function BlogTab() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [posts, setPosts] = useState<Array<{ id: string; title: string; slug: string; excerpt: string | null; status: string; created_at: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<'create' | 'edit' | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', slug: '', excerpt: '', content: '', image_url: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await fetchAllBlogPosts();
      setPosts(data as typeof posts);
      setLoading(false);
    })();
  }, []);

  const openCreate = () => {
    setForm({ title: '', slug: '', excerpt: '', content: '', image_url: '' });
    setEditId(null);
    setDialog('create');
  };

  const openEdit = (post: typeof posts[0]) => {
    setForm({ title: post.title, slug: post.slug, excerpt: post.excerpt ?? '', content: '', image_url: '' });
    setEditId(post.id);
    setDialog('edit');
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast({ title: 'Required', description: 'Title is required.', variant: 'destructive' }); return; }
    if (!user) return;
    setSaving(true);

    if (dialog === 'create') {
      const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const { error, id } = await createBlogPost({
        userId: user.id, title: form.title, slug,
        excerpt: form.excerpt, content: form.content, imageUrl: form.image_url, status: 'draft',
      });
      if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); }
      else { toast({ title: 'Created', description: 'Blog post created as draft.' }); setDialog(null); }
    } else if (dialog === 'edit' && editId) {
      const { error } = await updateBlogPost(editId, {
        title: form.title, slug: form.slug, excerpt: form.excerpt, content: form.content, image_url: form.image_url,
      });
      if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); }
      else { toast({ title: 'Saved', description: 'Blog post updated.' }); setDialog(null); }
    }

    setSaving(false);
    const data = await fetchAllBlogPosts();
    setPosts(data as typeof posts);
  };

  const handlePublish = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';
    await updateBlogPost(id, { status: newStatus });
    toast({ title: 'Updated', description: `Post ${newStatus === 'published' ? 'published' : 'unpublished'}.` });
    const data = await fetchAllBlogPosts();
    setPosts(data as typeof posts);
  };

  const handleDelete = async (id: string) => {
    await deleteBlogPost(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
    toast({ title: 'Deleted', description: 'Blog post deleted.' });
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">{posts.length} posts</p>
        <Button onClick={openCreate}><Plus className="mr-1.5 h-4 w-4" />New Post</Button>
      </div>
      <Card className="shadow-soft">
        <CardContent className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="p-4"><Skeleton className="h-4 w-64" /><Skeleton className="mt-2 h-3 w-32" /></div>)}
            </div>
          ) : posts.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {posts.map((post) => (
                <div key={post.id} className="flex items-center justify-between p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{post.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Created {new Date(post.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                      {post.status === 'published' ? 'Published' : 'Draft'}
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={() => handlePublish(post.id, post.status)}>
                      {post.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => openEdit(post)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" className="text-rose-500" onClick={() => handleDelete(post.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="p-8 text-sm text-slate-400 text-center">No blog posts yet.</p>}
        </CardContent>
      </Card>

      <Dialog open={!!dialog} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{dialog === 'create' ? 'New Blog Post' : 'Edit Blog Post'}</DialogTitle>
            <DialogDescription>{dialog === 'create' ? 'Create a new blog post (saved as draft).' : 'Edit this blog post.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5" /></div>
            <div><Label>Slug</Label><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated from title" className="mt-1.5" /></div>
            <div><Label>Excerpt</Label><Textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="mt-1.5 min-h-[60px]" /></div>
            <div><Label>Content</Label><Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="mt-1.5 min-h-[150px]" placeholder="Write your blog content here..." /></div>
            <div><Label>Image URL</Label><Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="mt-1.5" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {dialog === 'create' ? 'Create' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── FAQ TAB ─────────────────────────────────────────────────────────────────
function FaqTab() {
  const { toast } = useToast();
  const [faqs, setFaqs] = useState<Array<{ id: string; question: string; answer: string; published: boolean; sort_order: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<'create' | 'edit' | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ question: '', answer: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await fetchAllFaqs();
      setFaqs(data as typeof faqs);
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    if (!form.question.trim() || !form.answer.trim()) {
      toast({ title: 'Required', description: 'Both question and answer are required.', variant: 'destructive' }); return;
    }
    setSaving(true);
    if (dialog === 'create') {
      const { error } = await createFaq({ question: form.question, answer: form.answer, sort_order: faqs.length });
      if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); }
      else { toast({ title: 'Created' }); setDialog(null); }
    } else if (dialog === 'edit' && editId) {
      const { error } = await updateFaq(editId, { question: form.question, answer: form.answer });
      if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); }
      else { toast({ title: 'Saved' }); setDialog(null); }
    }
    setSaving(false);
    const data = await fetchAllFaqs();
    setFaqs(data as typeof faqs);
  };

  const handleDelete = async (id: string) => {
    await deleteFaq(id);
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    toast({ title: 'Deleted' });
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">{faqs.length} FAQs</p>
        <Button onClick={() => { setForm({ question: '', answer: '' }); setEditId(null); setDialog('create'); }}>
          <Plus className="mr-1.5 h-4 w-4" />Add FAQ
        </Button>
      </div>
      <div className="space-y-3">
        {loading ? Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-4 w-64" /><Skeleton className="mt-2 h-3 w-full" /></CardContent></Card>) :
          faqs.length > 0 ? faqs.map((faq) => (
            <Card key={faq.id} className="shadow-soft">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white">{faq.question}</p>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{faq.answer}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button size="sm" variant="ghost" onClick={() => { setForm({ question: faq.question, answer: faq.answer }); setEditId(faq.id); setDialog('edit'); }}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" className="text-rose-500" onClick={() => handleDelete(faq.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )) : <p className="p-8 text-sm text-slate-400 text-center">No FAQs yet.</p>}
      </div>

      <Dialog open={!!dialog} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{dialog === 'create' ? 'Add FAQ' : 'Edit FAQ'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>Question *</Label><Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="mt-1.5" /></div>
            <div><Label>Answer *</Label><Textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="mt-1.5 min-h-[100px]" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── TESTIMONIALS TAB ────────────────────────────────────────────────────────
function TestimonialsTab() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [testimonials, setTestimonials] = useState<Array<{ id: string; name: string; role: string | null; content: string; rating: number; avatar_url: string | null; published: boolean }>>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [form, setForm] = useState({ name: '', role: '', content: '', rating: '5' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
      setTestimonials((data as typeof testimonials) ?? []);
      setLoading(false);
    })();
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim() || !form.content.trim()) {
      toast({ title: 'Required', description: 'Name and content are required.', variant: 'destructive' }); return;
    }
    if (!user) return;
    setSaving(true);
    const { error } = await createTestimonial({
      name: form.name, role: form.role || undefined, content: form.content, rating: Number(form.rating),
    });
    setSaving(false);
    if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); }
    else {
      toast({ title: 'Created' });
      setDialog(false);
      const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
      setTestimonials((data as typeof testimonials) ?? []);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteTestimonial(id);
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    toast({ title: 'Deleted' });
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">{testimonials.length} testimonials</p>
        <Button onClick={() => { setForm({ name: '', role: '', content: '', rating: '5' }); setDialog(true); }}>
          <Plus className="mr-1.5 h-4 w-4" />Add Testimonial
        </Button>
      </div>
      <div className="space-y-3">
        {loading ? Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-4 w-64" /><Skeleton className="mt-2 h-3 w-full" /></CardContent></Card>) :
          testimonials.length > 0 ? testimonials.map((t) => (
            <Card key={t.id} className="shadow-soft">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                      {t.role && <p className="text-xs text-slate-400">— {t.role}</p>}
                    </div>
                    <div className="flex gap-0.5 mt-1">
                      {Array.from({ length: 5 }).map((_, j) => <Star key={j} className={`h-3.5 w-3.5 ${j < t.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />)}
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">&ldquo;{t.content}&rdquo;</p>
                  </div>
                  <Button size="sm" variant="ghost" className="text-rose-500 shrink-0" onClick={() => handleDelete(t.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </CardContent>
            </Card>
          )) : <p className="p-8 text-sm text-slate-400 text-center">No testimonials yet.</p>}
      </div>

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Testimonial</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" /></div>
            <div><Label>Role</Label><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Homeowner, Kigali" className="mt-1.5" /></div>
            <div><Label>Content *</Label><Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="mt-1.5 min-h-[100px]" /></div>
            <div><Label>Rating</Label><Input type="number" min="1" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="mt-1.5 w-24" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── SETTINGS TAB ────────────────────────────────────────────────────────────
function SettingsTab() {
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

  const updateField = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const updateToggle = (key: string) => {
    setSettings((prev) => ({ ...prev, [key]: prev[key] === true ? false : true }));
  };

  const handleSave = async (category: string) => {
    setSaving(true);
    const categoryKeys: Record<string, string[]> = {
      banner: ['banner_title', 'banner_subtitle', 'banner_image'],
      seo: ['meta_title', 'meta_description', 'meta_keywords'],
      contact: ['site_name', 'site_email', 'site_phone', 'site_address'],
      features: ['enable_registration', 'require_verification', 'enable_map_search', 'enable_messaging', 'maintenance_mode'],
    };
    const keys = categoryKeys[category] ?? [];
    const updates = keys.map((k) => ({ key: k, value: settings[k] }));
    const { error } = await updateSiteSettingsBulk(updates);
    setSaving(false);
    if (error) { toast({ title: 'Error', description: error, variant: 'destructive' }); }
    else { toast({ title: 'Saved', description: `${category} settings updated.` }); }
  };

  const getStr = (key: string) => typeof settings[key] === 'string' ? String(settings[key]).replace(/^"|"$/g, '') : '';
  const getBool = (key: string) => settings[key] === true || settings[key] === 'true';

  if (loading) {
    return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Banner Settings */}
      <Card className="shadow-soft">
        <CardHeader><CardTitle className="text-base">Homepage Banner</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Banner Title</Label><Input value={getStr('banner_title')} onChange={(e) => updateField('banner_title', e.target.value)} className="mt-1.5" /></div>
          <div><Label>Banner Subtitle</Label><Textarea value={getStr('banner_subtitle')} onChange={(e) => updateField('banner_subtitle', e.target.value)} className="mt-1.5 min-h-[60px]" /></div>
          <div><Label>Background Image URL</Label><Input value={getStr('banner_image')} onChange={(e) => updateField('banner_image', e.target.value)} className="mt-1.5" /></div>
          <Button onClick={() => handleSave('banner')} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save Banner</Button>
        </CardContent>
      </Card>

      {/* SEO Settings */}
      <Card className="shadow-soft">
        <CardHeader><CardTitle className="text-base">SEO Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Meta Title</Label><Input value={getStr('meta_title')} onChange={(e) => updateField('meta_title', e.target.value)} className="mt-1.5" /></div>
          <div><Label>Meta Description</Label><Textarea value={getStr('meta_description')} onChange={(e) => updateField('meta_description', e.target.value)} className="mt-1.5 min-h-[60px]" /></div>
          <div><Label>Meta Keywords</Label><Input value={getStr('meta_keywords')} onChange={(e) => updateField('meta_keywords', e.target.value)} className="mt-1.5" /></div>
          <Button onClick={() => handleSave('seo')} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save SEO</Button>
        </CardContent>
      </Card>

      {/* Contact Settings */}
      <Card className="shadow-soft">
        <CardHeader><CardTitle className="text-base">Contact Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Site Name</Label><Input value={getStr('site_name')} onChange={(e) => updateField('site_name', e.target.value)} className="mt-1.5" /></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label>Contact Email</Label><Input type="email" value={getStr('site_email')} onChange={(e) => updateField('site_email', e.target.value)} className="mt-1.5" /></div>
            <div><Label>Contact Phone</Label><Input value={getStr('site_phone')} onChange={(e) => updateField('site_phone', e.target.value)} className="mt-1.5" /></div>
          </div>
          <div><Label>Address</Label><Input value={getStr('site_address')} onChange={(e) => updateField('site_address', e.target.value)} className="mt-1.5" /></div>
          <Button onClick={() => handleSave('contact')} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save Contact</Button>
        </CardContent>
      </Card>

      {/* Feature Toggles */}
      <Card className="shadow-soft">
        <CardHeader><CardTitle className="text-base">Feature Toggles</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: 'enable_registration', label: 'Enable User Registration' },
            { key: 'require_verification', label: 'Require Property Verification' },
            { key: 'enable_map_search', label: 'Enable Map Search' },
            { key: 'enable_messaging', label: 'Enable Messaging' },
            { key: 'maintenance_mode', label: 'Maintenance Mode' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <Label className="text-sm font-normal cursor-pointer">{item.label}</Label>
              <button
                onClick={() => updateToggle(item.key)}
                className={`flex h-6 w-11 items-center rounded-full transition-colors ${getBool(item.key) ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}
              >
                <span className={`flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-transform ${getBool(item.key) ? 'translate-x-5.5 ml-0.5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
          <Button onClick={() => handleSave('features')} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save Features</Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── MAIN CMS PAGE ───────────────────────────────────────────────────────────
export default function AdminCMSPage() {
  return (
    <AdminShell title="Content Management" description="Manage homepage, blog, FAQs, testimonials, and platform settings">
      <Tabs defaultValue="blog">
        <TabsList className="mb-6">
          <TabsTrigger value="blog"><FileText className="mr-1.5 h-4 w-4" />Blog</TabsTrigger>
          <TabsTrigger value="faqs"><HelpCircle className="mr-1.5 h-4 w-4" />FAQs</TabsTrigger>
          <TabsTrigger value="testimonials"><Star className="mr-1.5 h-4 w-4" />Testimonials</TabsTrigger>
          <TabsTrigger value="settings"><ImageIcon className="mr-1.5 h-4 w-4" />Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="blog"><BlogTab /></TabsContent>
        <TabsContent value="faqs"><FaqTab /></TabsContent>
        <TabsContent value="testimonials"><TestimonialsTab /></TabsContent>
        <TabsContent value="settings"><SettingsTab /></TabsContent>
      </Tabs>
    </AdminShell>
  );
}
