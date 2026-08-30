import Link from 'next/link';
import { Building2, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const footerSections = [
  { title: 'Properties', links: [{ label: 'Buy Property', href: '/buy' }, { label: 'Rent Property', href: '/rent' }, { label: 'Sell Property', href: '/sell' }, { label: 'Map Search', href: '/buy?view=map' }, { label: 'Featured Listings', href: '/buy?filter=featured' }] },
  { title: 'Community', links: [{ label: 'Find an Agent', href: '/agents' }, { label: 'Developers', href: '/developers' }, { label: 'About Us', href: '/about' }, { label: 'Contact', href: '/contact' }, { label: 'Blog', href: '/blog' }] },
  { title: 'Account', links: [{ label: 'Sign In', href: '/login' }, { label: 'Register', href: '/register' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Messages', href: '/dashboard/messages' }, { label: 'Appointments', href: '/dashboard/appointments' }] },
];

export function Footer() {
  return (
    <footer className="relative bg-slate-900 text-slate-300 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 to-slate-950" />
      <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-3xl" />
      <div className="relative container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-soft"><Building2 className="h-5 w-5 text-white" /></div>
              <div><span className="font-display text-lg font-bold text-white">Rwanda Prop</span><span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400">Marketplace</span></div>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">Rwanda&apos;s trusted digital property marketplace. Discover, verify, rent and sell property with transparency and confidence.</p>
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-400"><MapPin className="h-4 w-4 text-emerald-400" />KG 9 Ave, Nyarutarama, Kigali, Rwanda</div>
              <div className="flex items-center gap-3 text-sm text-slate-400"><Phone className="h-4 w-4 text-emerald-400" />+250 788 100 200</div>
              <div className="flex items-center gap-3 text-sm text-slate-400"><Mail className="h-4 w-4 text-emerald-400" />hello@rwandaprop.rw</div>
            </div>
            <div className="mt-6 flex items-center gap-3">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-400 transition-all hover:bg-emerald-500 hover:text-white"><Icon className="h-4 w-4" /></a>
              ))}
            </div>
          </div>
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{section.title}</h3>
              <ul className="mt-4 space-y-3">{section.links.map((link) => (<li key={link.href}><Link href={link.href} className="text-sm text-slate-400 transition-colors hover:text-emerald-400">{link.label}</Link></li>))}</ul>
            </div>
          ))}
        </div>
        <div className="mt-14 border-t border-slate-800 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} Rwanda Digital Property Marketplace. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm text-slate-500">
              <Link href="/privacy" className="hover:text-slate-300">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-slate-300">Terms of Service</Link>
              <Link href="/cookies" className="hover:text-slate-300">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
