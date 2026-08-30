'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/supabase';
import { createPropertyListing, uploadPropertyImage } from '@/queries';
import { slugify } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/utils';
import {
  Building2, Mail, Lock, User, Eye, EyeOff,
  ArrowRight, ArrowLeft, Home, Briefcase,
  Users, Phone, Search,
  CheckCircle2, Upload, X, Loader2, MapPin, Camera,
  DollarSign, Bed, Globe, Calendar,
} from 'lucide-react';

/* ── Role definitions ── */
const roles = [
  { value: 'buyer', label: 'Property Owner', description: 'I own property and want to list it', icon: Home },
  { value: 'agent', label: 'Real Estate Agent', description: 'I help clients buy, sell, and rent', icon: Briefcase },
  { value: 'developer', label: 'Developer / Company', description: 'I develop or manage properties', icon: Users },
  { value: 'seeker', label: 'Property Seeker', description: 'I want to buy or rent property', icon: Search },
];

const specialtyOptions = ['Residential', 'Commercial', 'Land', 'Luxury', 'Apartments', 'Industrial', 'Retail', 'Mixed Use'];
const languageOptions = ['Kinyarwanda', 'English', 'French', 'Swahili'];

/* ── Property form data ── */
const districts = ['Gasabo', 'Nyarugenge', 'Kicukiro', 'Rubavu', 'Musanze', 'Huye', 'Muhanga', 'Rwamagana', 'Gisenyi'];
const propertyTypes = [
  { value: 'apartment', label: 'Apartment' }, { value: 'house', label: 'House' },
  { value: 'villa', label: 'Villa' }, { value: 'land', label: 'Land' },
  { value: 'commercial', label: 'Commercial' }, { value: 'office', label: 'Office' },
];
const amenityOptions = ['Swimming Pool', 'Garden', 'Security Guard', 'Parking', 'Air Conditioning', 'Backup Generator', 'Borehole Water', 'Fiber Internet', 'Gym', 'Elevator'];

const stepLabels = ['Who you are', 'Your details', 'List property'];

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledRole = searchParams.get('role');
  const { user, signUp } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(prefilledRole ? 2 : 1);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ── Step 1: Role ── */
  const [role, setRole] = useState(() => {
    if (prefilledRole === 'seller') return 'buyer';
    if (prefilledRole === 'agent') return 'agent';
    if (prefilledRole === 'developer') return 'developer';
    return 'buyer';
  });

  /* ── Step 2: Shared ── */
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  /* ── Step 2: Property Owner ── */
  const [fullName, setFullName] = useState('');

  /* ── Step 2: Agent ── */
  const [agentName, setAgentName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [experience, setExperience] = useState('');
  const [agentSpecialties, setAgentSpecialties] = useState<string[]>([]);
  const [agentBio, setAgentBio] = useState('');
  const [agentLanguages, setAgentLanguages] = useState<string[]>(['English']);

  /* ── Step 2: Developer ── */
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [established, setEstablished] = useState('');
  const [devSpecialties, setDevSpecialties] = useState<string[]>([]);
  const [companyDescription, setCompanyDescription] = useState('');

  /* ── Step 3: Property (owner only) ── */
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<Array<{ id: string; url: string; alt: string }>>([]);
  const [form, setForm] = useState({
    title: '', type: '', status: 'for-sale', price: '', currency: 'RWF',
    district: '', sector: '', cell: '', street: '',
    description: '', bedrooms: '0', bathrooms: '0',
    area_sqm: '0', plot_size: '0', parking: '0',
    furnished: false, latitude: '', longitude: '',
    contactName: '', contactPhone: '', contactEmail: '',
  });
  const [amenities, setAmenities] = useState<string[]>([]);

  const selectedRole = roles.find((r) => r.value === role);

  useEffect(() => {
    if (user && !form.contactName) {
      const n = role === 'developer' ? companyName : role === 'agent' ? agentName : fullName;
      setForm((prev) => ({ ...prev, contactName: n || user.user_metadata?.full_name || '', contactEmail: user.email || email }));
    }
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const goToStep = (step: 1 | 2 | 3) => { setError(null); setCurrentStep(step); };

  /* ── Toggle specialty helper ── */
  const toggleSpecialty = (value: string, list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    setList((prev) => prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value]);
  };

  /* ──────────────────────────────────────────
     STEP 2 SUBMIT: Create account + role profile
     ────────────────────────────────────────── */
  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const displayName = role === 'developer' ? companyName : role === 'agent' ? agentName : fullName;

    // Build metadata — the DB trigger reads this to create profile + role row
    const meta: Record<string, any> = {
      full_name: displayName,
      role,
      phone,
    };
    if (role === 'agent') {
      meta.agency = agencyName;
      meta.bio = agentBio;
      meta.specialties = agentSpecialties;
      meta.experience = Number(experience) || 0;
      meta.languages = agentLanguages;
    }
    if (role === 'developer') {
      meta.website = website;
      meta.description = companyDescription;
      meta.established = Number(established) || null;
      meta.specialties = devSpecialties;
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: meta },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Send welcome email (non-blocking)
    const userName = fullName || email.split('@')[0];
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      import('@/queries').then(({ sendEmail, fetchProfile }) => {
        fetchProfile(session.user.id).then((profile) => {
          sendEmail('welcome', {
            to: email,
            name: profile?.full_name ?? userName,
          });
        });
      });
    }

    setLoading(false);

    // No email confirmation — go straight to next step
    if (role === 'buyer') {
      // Property Owner → go to step 3 (list property) or dashboard
      goToStep(3);
    } else if (role === 'admin') {
      router.push('/admin');
    } else if (role === 'agent') {
      router.push('/agent');
    } else if (role === 'developer') {
      router.push('/developer');
    } else {
      // seeker and any other role → dashboard
      router.push('/dashboard');
    }
  };

  /* ── Image upload ── */
  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setError('Session not ready'); return; }
    setUploading(true);
    const newImages: Array<{ id: string; url: string; alt: string }> = [];
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) continue;
      const { error, url } = await uploadPropertyImage(session.user.id, file);
      if (!error && url) newImages.push({ id: `img-${Date.now()}-${Math.random().toString(36).slice(2)}`, url, alt: file.name });
    }
    setImages((prev) => [...prev, ...newImages]);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  /* ── Property submit ── */
  const handlePropertySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setError('Session expired'); return; }
    if (!form.title.trim() || !form.type || !form.price || !form.district) {
      setError('Please fill in title, type, price, and district.'); return;
    }
    setSubmitting(true);
    setError(null);
    const { error } = await createPropertyListing({
      user_id: session.user.id, title: form.title,
      slug: slugify(form.title) + '-' + Date.now().toString(36),
      description: form.description, type: form.type, status: form.status,
      price: Number(form.price), currency: form.currency,
      district: form.district, sector: form.sector, street: form.street,
      bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms),
      area_sqm: Number(form.area_sqm), furnished: form.furnished,
      parking: Number(form.parking), amenities, images,
    });
    setSubmitting(false);
    if (error) setError(error);
    else router.push('/dashboard/properties');
  };

  const toggleAmenity = (a: string) => setAmenities((p) => p.includes(a) ? p.filter((x) => x !== a) : [...p, a]);

  const sectionTitle = (icon: React.ReactNode, label: string, badge?: string) => (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">{icon}</div>
      <h3 className="font-semibold text-slate-900 text-sm">{label}</h3>
      {badge && <span className="text-xs font-medium text-slate-400">{badge}</span>}
    </div>
  );

  const inputCls = 'h-12 rounded-xl border-slate-200 focus:border-slate-900 focus:ring-slate-900/10';

  /* ── Specialty chips ── */
  const renderSpecialtyChips = (selected: string[], setSelected: React.Dispatch<React.SetStateAction<string[]>>) => (
    <div className="grid grid-cols-2 gap-2">
      {specialtyOptions.map((s) => (
        <label key={s} className={cn('flex items-center gap-2.5 p-2.5 rounded-lg cursor-pointer transition-colors', selected.includes(s) ? 'bg-slate-50' : 'hover:bg-slate-50/50')}>
          <Checkbox checked={selected.includes(s)} onCheckedChange={() => toggleSpecialty(s, selected, setSelected)} className="rounded-md" />
          <span className="text-sm text-slate-700">{s}</span>
        </label>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-white">
      {/* ════════ LEFT PANEL ════════ */}
      <div className="hidden lg:flex lg:w-[42%] xl:w-[45%] relative overflow-hidden bg-slate-900 shrink-0">
        <div className="absolute inset-0 bg-cover bg-center opacity-40" style={{ backgroundImage: "url(https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop)" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/95 via-slate-900/85 to-slate-900/95" />

        <div className="relative flex flex-col w-full h-screen sticky top-0">
          <div className="p-10 pb-0">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20 transition-transform group-hover:scale-105">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="font-display text-lg font-bold text-white">Rwanda Prop</span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-emerald-400/80 font-medium">Marketplace</span>
              </div>
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-center px-10">
            <h2 className="font-display text-[2rem] font-bold leading-[1.15] text-white max-w-sm">
              {currentStep === 1 && "How do you want to use Rwanda Prop?"}
              {currentStep === 2 && role === 'buyer' && "Tell us about yourself"}
              {currentStep === 2 && role === 'agent' && "Set up your agent profile"}
              {currentStep === 2 && role === 'developer' && "Tell us about your company"}
              {currentStep === 2 && role === 'seeker' && "Create your account"}
              {currentStep === 3 && "List your first property"}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-300/90 max-w-sm">
              {currentStep === 1 && "Tell us a bit about yourself so we can personalize your experience."}
              {currentStep === 2 && role === 'buyer' && "We'll use this to set up your account. You can list property right after."}
              {currentStep === 2 && role === 'agent' && "Your professional details help buyers and sellers find and trust you."}
              {currentStep === 2 && role === 'developer' && "Your company profile will be visible to potential buyers and partners."}
              {currentStep === 2 && role === 'seeker' && "Browse, inquire, and connect with property owners across Rwanda."}
              {currentStep === 3 && "Add your property details to reach thousands of buyers and renters across Rwanda."}
            </p>

            {/* Step indicator */}
            <div className="mt-10 space-y-0">
              {stepLabels.map((label, i) => {
                const isCompleted = i + 1 < currentStep;
                const isCurrent = i + 1 === currentStep;
                // Skip step 3 indicator for agents/devs/seekers
                if (i === 2 && role !== 'buyer') return null;
                return (
                  <div key={i} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300',
                        isCompleted ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                          : isCurrent ? 'bg-white text-slate-900 shadow-lg shadow-white/20'
                            : 'bg-white/10 text-white/30 border border-white/10'
                      )}>
                        {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                      </div>
                      {i < stepLabels.length - 1 && (i < 2 || role === 'buyer') && (
                        <div className={cn('w-px h-8 my-1', isCompleted ? 'bg-emerald-500/50' : 'bg-white/10')} />
                      )}
                    </div>
                    <div className="pt-2.5">
                      <p className={cn('text-sm font-semibold', isCurrent ? 'text-white' : isCompleted ? 'text-emerald-400' : 'text-white/30')}>{label}</p>
                      {isCurrent && <p className="text-xs text-white/50 mt-0.5">Step {i + 1} of {role === 'buyer' ? 3 : 2}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-10 pt-0">
            <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} Rwanda Digital Property Marketplace</p>
          </div>
        </div>
      </div>

      {/* ════════ RIGHT PANEL ════════ */}
      <div ref={scrollRef} className="flex w-full lg:w-[58%] xl:w-[55%] overflow-y-auto bg-white">
        <div className="w-full max-w-xl mx-auto px-6 py-8 sm:px-10 sm:py-12 lg:py-16 xl:px-12">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 shadow-md">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-slate-900">Rwanda Prop</span>
            </Link>
          </div>

          {/* Back button */}
          {currentStep > 1 && (
            <button onClick={() => goToStep((currentStep - 1) as 1 | 2 | 3)} className="mb-6 flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-slate-900 transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          )}

          {/* Mobile progress */}
          <div className="lg:hidden mb-8">
            <div className="flex items-center gap-1.5">
              {(role === 'buyer' ? [1, 2, 3] : [1, 2]).map((s) => (
                <div key={s} className="flex-1">
                  <div className={cn('h-1.5 rounded-full transition-colors', s <= currentStep ? 'bg-slate-900' : 'bg-slate-200')} />
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2 font-medium">Step {currentStep} of {role === 'buyer' ? 3 : 2}</p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3.5 text-sm text-rose-600 flex items-start gap-2.5">
              <div className="h-5 w-5 shrink-0 mt-0.5 rounded-full bg-rose-100 flex items-center justify-center"><X className="h-3 w-3 text-rose-500" /></div>
              <span>{error}</span>
            </div>
          )}

          {/* ════════════════════════════════════
              STEP 1: Choose role
              ════════════════════════════════════ */}
          {currentStep === 1 && (
            <>
              <h1 className="font-display text-[1.75rem] font-bold text-slate-900 tracking-tight">Get Started</h1>
              <p className="mt-2 text-[15px] text-slate-500">First, tell us who you are.</p>

              <div className="mt-8 space-y-3">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const isSelected = role === r.value;
                  return (
                    <button key={r.value} onClick={() => setRole(r.value)}
                      className={cn('w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all duration-200',
                        isSelected ? 'border-slate-900 bg-white shadow-lg shadow-slate-900/5' : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md')}>
                      <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors',
                        isSelected ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400')}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900">{r.label}</p>
                        <p className="text-sm text-slate-500 mt-0.5">{r.description}</p>
                      </div>
                      <div className={cn('h-6 w-6 shrink-0 rounded-full border-2 flex items-center justify-center transition-all',
                        isSelected ? 'border-slate-900 bg-slate-900' : 'border-slate-200')}>
                        {isSelected && <CheckCircle2 className="h-4 w-4 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <Button onClick={() => goToStep(2)} size="lg" className="w-full mt-8 h-12 text-[15px] font-semibold rounded-xl">
                Continue <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <p className="mt-8 text-center text-sm text-slate-500">
                Already have an account? <Link href="/login" className="font-semibold text-slate-900 hover:underline underline-offset-2">Sign in</Link>
              </p>
            </>
          )}

          {/* ════════════════════════════════════
              STEP 2: Role-specific account form
              ════════════════════════════════════ */}
          {currentStep === 2 && (
            <form onSubmit={handleAccountSubmit} className="space-y-6">
              {/* ── Header ── */}
              <div>
                <h1 className="font-display text-[1.75rem] font-bold text-slate-900 tracking-tight">
                  {role === 'buyer' && 'Create your account'}
                  {role === 'agent' && 'Agent profile'}
                  {role === 'developer' && 'Company profile'}
                  {role === 'seeker' && 'Your details'}
                </h1>
                <p className="mt-2 text-[15px] text-slate-500">
                  {role === 'buyer' && 'Just a few details and you\'re in.'}
                  {role === 'agent' && 'Set up your professional presence on Rwanda Prop.'}
                  {role === 'developer' && 'Create your company profile to showcase your projects.'}
                  {role === 'seeker' && 'Create an account to browse, inquire, and connect with property owners.'}
                </p>
              </div>

              {/* ── Contact credentials (all roles) ── */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100"><Lock className="h-4 w-4 text-slate-600" /></div>
                  <h3 className="font-semibold text-slate-900 text-sm">Account Credentials</h3>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Email Address *</Label>
                    <div className="relative mt-2">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={`pl-11 ${inputCls}`} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Password *</Label>
                    <div className="relative mt-2">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input type={showPassword ? 'text' : 'password'} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" className={`pl-11 pr-11 ${inputCls}`} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* ══════════ PROPERTY OWNER ══════════ */}
              {role === 'buyer' && (
                <div className="space-y-4">
                  {sectionTitle(<User className="h-4 w-4 text-slate-600" />, 'Personal Information')}
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Full Name *</Label>
                    <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Jean Mugabo" className={`mt-2 ${inputCls}`} />
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Phone Number</Label>
                    <div className="relative mt-2">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+250 7XX XXX XXX" className={`pl-11 ${inputCls}`} />
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════ AGENT ══════════ */}
              {role === 'agent' && (
                <>
                  <div className="space-y-4">
                    {sectionTitle(<User className="h-4 w-4 text-slate-600" />, 'Personal Information')}
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-slate-700">Full Name *</Label>
                        <Input required value={agentName} onChange={(e) => setAgentName(e.target.value)} placeholder="e.g. Marie Habimana" className={`mt-2 ${inputCls}`} />
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-slate-700">Phone Number</Label>
                        <div className="relative mt-2">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+250 7XX XXX XXX" className={`pl-11 ${inputCls}`} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {sectionTitle(<Briefcase className="h-4 w-4 text-slate-600" />, 'Professional Details')}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <Label className="text-sm font-medium text-slate-700">Agency / Brokerage</Label>
                        <Input value={agencyName} onChange={(e) => setAgencyName(e.target.value)} placeholder="e.g. Kigali Realty" className={`mt-2 ${inputCls}`} />
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-slate-700">Years of Experience</Label>
                        <div className="relative mt-2">
                          <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input type="number" min="0" value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 5" className={`pl-11 ${inputCls}`} />
                        </div>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700 mb-2 block">Specialties</Label>
                      {renderSpecialtyChips(agentSpecialties, setAgentSpecialties)}
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Languages</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {languageOptions.map((l) => (
                          <button key={l} type="button" onClick={() => toggleSpecialty(l, agentLanguages, setAgentLanguages)}
                            className={cn('px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors',
                              agentLanguages.includes(l) ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300')}>
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Professional Bio</Label>
                      <Textarea value={agentBio} onChange={(e) => setAgentBio(e.target.value)} placeholder="Tell buyers and sellers about your experience, track record, and what makes you different..." className={`mt-2 min-h-[100px] rounded-xl border-slate-200 focus:border-slate-900 focus:ring-slate-900/10 resize-none`} />
                    </div>
                  </div>
                </>
              )}

              {/* ══════════ PROPERTY SEEKER ══════════ */}
              {role === 'seeker' && (
                <div className="space-y-4">
                  {sectionTitle(<Search className="h-4 w-4 text-slate-600" />, 'Personal Information')}
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Full Name *</Label>
                    <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Alice Uwimana" className={`mt-2 ${inputCls}`} />
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Phone Number</Label>
                    <div className="relative mt-2">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+250 7XX XXX XXX" className={`pl-11 ${inputCls}`} />
                    </div>
                  </div>
                  <div className="rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 p-4">
                    <p className="text-sm text-blue-700 dark:text-blue-400 font-medium">What you can do as a Property Seeker:</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-blue-600/80 dark:text-blue-400/80">
                      <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />Browse and save properties for sale or rent</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />Send inquiries directly to property owners</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />Schedule viewing appointments</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />Get matched with properties that fit your needs</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* ══════════ DEVELOPER ══════════ */}
              {role === 'developer' && (
                <>
                  <div className="space-y-4">
                    {sectionTitle(<Building2 className="h-4 w-4 text-slate-600" />, 'Company Information')}
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Company Name *</Label>
                      <Input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g. Amahoro Developments Ltd" className={`mt-2 ${inputCls}`} />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <Label className="text-sm font-medium text-slate-700">Phone Number</Label>
                        <div className="relative mt-2">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+250 7XX XXX XXX" className={`pl-11 ${inputCls}`} />
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-slate-700">Year Established</Label>
                        <div className="relative mt-2">
                          <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input type="number" min="1900" max={new Date().getFullYear()} value={established} onChange={(e) => setEstablished(e.target.value)} placeholder="e.g. 2015" className={`pl-11 ${inputCls}`} />
                        </div>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Website</Label>
                      <div className="relative mt-2">
                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourcompany.com" className={`pl-11 ${inputCls}`} />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700 mb-2 block">Specialties</Label>
                      {renderSpecialtyChips(devSpecialties, setDevSpecialties)}
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Company Description</Label>
                      <Textarea value={companyDescription} onChange={(e) => setCompanyDescription(e.target.value)} placeholder="Describe your company, portfolio, and what you offer..." className={`mt-2 min-h-[100px] rounded-xl border-slate-200 focus:border-slate-900 focus:ring-slate-900/10 resize-none`} />
                    </div>
                  </div>
                </>
              )}

              <div className="pt-2 pb-4 space-y-4">
                <label className="flex items-start gap-3 text-sm text-slate-600 cursor-pointer">
                  <input type="checkbox" required className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20" />
                  <span className="leading-relaxed">
                    I agree to the <Link href="/terms" className="font-medium text-slate-900 hover:underline underline-offset-2">Terms of Service</Link> and <Link href="/privacy" className="font-medium text-slate-900 hover:underline underline-offset-2">Privacy Policy</Link>
                  </span>
                </label>

                <Button type="submit" size="lg" className="w-full h-12 text-[15px] font-semibold rounded-xl" disabled={loading}>
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...</> : <>Create Account<ArrowRight className="ml-2 h-4 w-4" /></>}
                </Button>

                <p className="text-center text-sm text-slate-500">
                  Already have an account? <Link href="/login" className="font-semibold text-slate-900 hover:underline underline-offset-2">Sign in</Link>
                </p>
              </div>
            </form>
          )}

          {/* ════════════════════════════════════
              STEP 3: Property listing (owner only)
              ════════════════════════════════════ */}
          {currentStep === 3 && (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="font-display text-[1.75rem] font-bold text-slate-900 tracking-tight">List your property</h1>
                  <p className="mt-2 text-[15px] text-slate-500">Fill in the details. You can always edit later.</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard')} className="text-slate-400 hover:text-slate-600 shrink-0 hidden sm:flex rounded-lg">Skip for now</Button>
              </div>

              <form onSubmit={handlePropertySubmit} className="mt-8 space-y-8">
                {/* Basic Info */}
                <div className="space-y-4">
                  {sectionTitle(<Home className="h-4 w-4 text-slate-600" />, 'Basic Information')}
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Property Title *</Label>
                    <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Modern Villa in Nyarutarama" className={`mt-2 ${inputCls}`} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Property Type *</Label>
                      <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                        <SelectTrigger className={`mt-2 ${inputCls}`}><SelectValue placeholder="Select type" /></SelectTrigger>
                        <SelectContent>{propertyTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Listing Type *</Label>
                      <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                        <SelectTrigger className={`mt-2 ${inputCls}`}><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="for-sale">For Sale</SelectItem><SelectItem value="for-rent">For Rent</SelectItem></SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Description</Label>
                    <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your property in detail..." className={`mt-2 min-h-[110px] rounded-xl border-slate-200 focus:border-slate-900 focus:ring-slate-900/10 resize-none`} />
                  </div>
                </div>

                {/* Pricing */}
                <div className="space-y-4">
                  {sectionTitle(<DollarSign className="h-4 w-4 text-slate-600" />, 'Pricing')}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Price *</Label>
                      <Input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="e.g. 850,000,000" className={`mt-2 ${inputCls}`} />
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Currency</Label>
                      <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                        <SelectTrigger className={`mt-2 ${inputCls}`}><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="RWF">RWF — Rwandan Franc</SelectItem><SelectItem value="USD">USD — US Dollar</SelectItem></SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-4">
                  {sectionTitle(<Bed className="h-4 w-4 text-slate-600" />, 'Property Details')}
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {[{ l: 'Bedrooms', k: 'bedrooms' }, { l: 'Bathrooms', k: 'bathrooms' }, { l: 'Area (m²)', k: 'area_sqm' }, { l: 'Parking', k: 'parking' }].map(({ l, k }) => (
                      <div key={k}>
                        <Label className="text-xs font-medium text-slate-500 uppercase tracking-wide">{l}</Label>
                        <Input type="number" min="0" value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={`mt-2 ${inputCls}`} />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <Label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Plot Size (m²)</Label>
                      <Input type="number" min="0" value={form.plot_size} onChange={(e) => setForm({ ...form, plot_size: e.target.value })} className={`mt-2 ${inputCls}`} />
                    </div>
                    <div className="flex items-center gap-2.5 pt-8">
                      <Checkbox id="furnished" checked={form.furnished} onCheckedChange={(v) => setForm({ ...form, furnished: v === true })} className="rounded-md" />
                      <Label htmlFor="furnished" className="cursor-pointer text-sm font-medium text-slate-700">Furnished</Label>
                    </div>
                  </div>
                </div>

                {/* Amenities */}
                <div className="space-y-4">
                  {sectionTitle(<CheckCircle2 className="h-4 w-4 text-slate-600" />, 'Amenities', amenities.length ? `${amenities.length} selected` : undefined)}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {amenityOptions.map((a) => (
                      <label key={a} className={cn('flex items-center gap-2.5 p-2.5 -m-1 rounded-lg cursor-pointer transition-colors', amenities.includes(a) ? 'bg-slate-50' : 'hover:bg-slate-50/50')}>
                        <Checkbox id={`reg-a-${a}`} checked={amenities.includes(a)} onCheckedChange={() => toggleAmenity(a)} className="rounded-md" />
                        <span className="text-sm text-slate-700">{a}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-4">
                  {sectionTitle(<MapPin className="h-4 w-4 text-slate-600" />, 'Location')}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium text-slate-700">District *</Label>
                      <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}>
                        <SelectTrigger className={`mt-2 ${inputCls}`}><SelectValue placeholder="Select district" /></SelectTrigger>
                        <SelectContent>{districts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Sector</Label>
                      <Input value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} placeholder="e.g. Nyarutarama" className={`mt-2 ${inputCls}`} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Street Address</Label>
                      <Input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} placeholder="e.g. KG 9 Ave" className={`mt-2 ${inputCls}`} />
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Cell</Label>
                      <Input value={form.cell} onChange={(e) => setForm({ ...form, cell: e.target.value })} placeholder="e.g. Nyarutarama Cell" className={`mt-2 ${inputCls}`} />
                    </div>
                  </div>
                </div>

                {/* Photos */}
                <div className="space-y-4">
                  {sectionTitle(<Camera className="h-4 w-4 text-slate-600" />, 'Photos', images.length ? `${images.length} uploaded` : undefined)}
                  <div className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center cursor-pointer hover:border-slate-400 hover:bg-slate-50/50 transition-all" onClick={() => fileInputRef.current?.click()}>
                    {uploading ? (
                      <div className="flex flex-col items-center"><Loader2 className="h-8 w-8 text-slate-400 animate-spin" /><p className="mt-3 text-sm font-medium text-slate-500">Uploading...</p></div>
                    ) : (
                      <>
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100"><Upload className="h-5 w-5 text-slate-400" /></div>
                        <p className="mt-3 text-sm font-medium text-slate-600">Click to upload photos</p>
                        <p className="mt-1 text-xs text-slate-400">PNG, JPG or WebP — up to 10MB each</p>
                      </>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleImageSelect} />
                  </div>
                  {images.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                      {images.map((img) => (
                        <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                          <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                          <button type="button" onClick={() => setImages((p) => p.filter((x) => x.id !== img.id))}
                            className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Contact */}
                <div className="space-y-4">
                  {sectionTitle(<User className="h-4 w-4 text-slate-600" />, 'Contact Information')}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Contact Name</Label>
                      <Input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Your name" className={`mt-2 ${inputCls}`} />
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-700">Phone</Label>
                      <Input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} placeholder="+250 7XX XXX XXX" className={`mt-2 ${inputCls}`} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Email</Label>
                    <Input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="your@email.com" className={`mt-2 ${inputCls}`} />
                  </div>
                </div>

                {/* Submit */}
                <div className="pt-2 pb-4 space-y-3">
                  <Button type="submit" size="lg" className="w-full h-12 text-[15px] font-semibold rounded-xl" disabled={submitting || uploading}>
                    {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting listing...</> : <>Submit Listing<ArrowRight className="ml-2 h-4 w-4" /></>}
                  </Button>
                  <Button type="button" variant="ghost" size="lg" onClick={() => router.push('/dashboard')} className="w-full text-slate-400 hover:text-slate-600 sm:hidden rounded-xl">
                    Skip for now
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
