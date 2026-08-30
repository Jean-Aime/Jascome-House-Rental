'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { cn } from '@/Frontend/utils';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { Button } from '@/Frontend/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from '@/Frontend/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/Frontend/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/Frontend/components/ui/avatar';
import {
  Building2,
  Menu,
  Search,
  KeyRound,
  Users,
  Building,
  Phone,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  User,
  Info,
  ArrowRight,
} from 'lucide-react';

const propertiesLinks = [
  { href: '/buy', label: 'Buy Property', icon: Search, description: 'Find your dream home' },
  { href: '/rent', label: 'Rent Property', icon: KeyRound, description: 'Find rentals near you' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => pathname === href;
  const isPropertiesActive = propertiesLinks.some((l) => pathname === l.href);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm'
          : 'bg-transparent'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between lg:h-18">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 shadow-sm transition-transform group-hover:scale-105">
              <Building2 className="h-4.5 w-4.5 text-white dark:text-slate-900" />
            </div>
            <div className="hidden sm:block leading-none">
              <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Rwanda Prop
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {/* Properties Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors rounded-lg',
                    isPropertiesActive
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  Properties
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 p-2">
                {propertiesLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <DropdownMenuItem key={link.href} asChild>
                      <Link
                        href={link.href}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer',
                          isActive(link.href) && 'bg-slate-100 dark:bg-slate-800'
                        )}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                          <Icon className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{link.label}</div>
                          <div className="text-xs text-slate-400">{link.description}</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Agents */}
            <Link
              href="/agents"
              className={cn(
                'px-3 py-2 text-sm font-medium transition-colors rounded-lg',
                isActive('/agents')
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              Agents
            </Link>

            {/* Developers */}
            <Link
              href="/developers"
              className={cn(
                'px-3 py-2 text-sm font-medium transition-colors rounded-lg',
                isActive('/developers')
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              Developers
            </Link>

            {/* Pricing */}
            <Link
              href="/pricing"
              className={cn(
                'px-3 py-2 text-sm font-medium transition-colors rounded-lg',
                isActive('/pricing')
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              Pricing
            </Link>

            {/* Contact */}
            <Link
              href="/contact"
              className={cn(
                'px-3 py-2 text-sm font-medium transition-colors rounded-lg',
                isActive('/contact')
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              Contact
            </Link>

            {/* About */}
            <Link
              href="/about"
              className={cn(
                'px-3 py-2 text-sm font-medium transition-colors rounded-lg',
                isActive('/about')
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              About
            </Link>
          </nav>

          {/* Desktop Auth / User Menu */}
          <div className="hidden lg:flex items-center gap-3">
            {loading ? (
              <div className="flex items-center gap-3">
                <div className="h-9 w-28 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
              </div>
            ) : user ? (
              /* Logged-in: Avatar dropdown with Dashboard */
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-gradient-to-br from-slate-700 to-slate-900 text-white text-xs font-semibold">
                        {(user.user_metadata?.full_name?.[0] || user.email?.[0] || 'U').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">{user.user_metadata?.full_name || 'User'}</p>
                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer">
                      <LayoutDashboard className="h-4 w-4 text-slate-400" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/profile" className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer">
                      <User className="h-4 w-4 text-slate-400" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer text-red-600 focus:text-red-600"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              /* Guest: Get Started CTA only */
              <Button size="sm" className="shadow-sm px-5" asChild>
                <Link href="/register">
                  Get Started
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>

          {/* Mobile Menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px] p-0">
              <SheetHeader className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                <SheetTitle className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700">
                    <Building2 className="h-4.5 w-4.5 text-white" />
                  </div>
                  <span className="font-display font-bold">Rwanda Prop</span>
                </SheetTitle>
              </SheetHeader>

              <nav className="flex flex-col px-4 py-4 gap-0.5">
                {/* Properties Section */}
                <div className="px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Properties</p>
                </div>
                {propertiesLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive(link.href)
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          : 'text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      )}
                    >
                      <Icon className="h-4 w-4 text-slate-400" />
                      {link.label}
                    </Link>
                  );
                })}
                {/* Main Links */}
                {[
                  { href: '/agents', label: 'Agents', icon: Users },
                  { href: '/developers', label: 'Developers', icon: Building },
                  { href: '/contact', label: 'Contact', icon: Phone },
                  { href: '/about', label: 'About', icon: Info },
                ].map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive(link.href)
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          : 'text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      )}
                    >
                      <Icon className="h-4 w-4 text-slate-400" />
                      {link.label}
                    </Link>
                  );
                })}

                <div className="my-2 h-px bg-slate-100 dark:bg-slate-800" />

                {/* Auth Section */}
                <div className="px-2 pt-2 pb-4 space-y-2">
                  {user ? (
                    <>
                      <div className="flex items-center gap-3 px-3 py-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-gradient-to-br from-slate-700 to-slate-900 text-white text-xs font-semibold">
                            {(user.user_metadata?.full_name?.[0] || user.email?.[0] || 'U').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{user.user_metadata?.full_name || 'User'}</p>
                          <p className="text-xs text-slate-400 truncate">{user.email}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="w-full" asChild onClick={() => setOpen(false)}>
                        <Link href="/dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-red-600 hover:text-red-600 hover:bg-red-50"
                        onClick={() => { signOut(); setOpen(false); }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" className="w-full" asChild onClick={() => setOpen(false)}>
                      <Link href="/register">
                        Get Started
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </Button>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
