'use client';
import { useState, useEffect } from 'react';
import { AgentShell } from '@/components/agent/agent-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fetchAgentReviews } from '@/queries';
import { Star, MessageSquare, Inbox } from 'lucide-react';
export default function AgentReviewsPage() {
  const { user } = useAuth(); const [reviews, setReviews] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { if (!user) return; (async () => { setLoading(true); const data = await fetchAgentReviews(user.id); setReviews(data); setLoading(false); })(); }, [user]);
  const avgRating = reviews.length > 0 ? reviews.reduce((sum: number, r: any) => sum + (r.rating ?? 0), 0) / reviews.length : 0;
  return (
    <AgentShell title="Reviews" description="Client reviews and feedback">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
        <Card className="shadow-soft"><CardContent className="p-5 text-center"><div className="flex justify-center"><Star className="h-8 w-8 text-amber-500" /></div><p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{avgRating.toFixed(1)}</p><p className="text-sm text-slate-500">Average Rating</p></CardContent></Card>
        <Card className="shadow-soft"><CardContent className="p-5 text-center"><div className="flex justify-center"><MessageSquare className="h-8 w-8 text-blue-500" /></div><p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{reviews.length}</p><p className="text-sm text-slate-500">Total Reviews</p></CardContent></Card>
        <Card className="shadow-soft"><CardContent className="p-5 text-center"><div className="flex justify-center"><Star className="h-8 w-8 text-emerald-500" /></div><p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{reviews.filter((r: any) => r.rating >= 4).length}</p><p className="text-sm text-slate-500">5-Star Reviews</p></CardContent></Card>
      </div>
      {loading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="shadow-soft"><CardContent className="p-5"><Skeleton className="h-4 w-48" /><Skeleton className="mt-2 h-3 w-full" /></CardContent></Card>)}</div>
      : reviews.length > 0 ? <div className="space-y-3">{reviews.map((review: any) => (
        <Card key={review.id} className="shadow-soft"><CardContent className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300 shrink-0">{review.profiles?.full_name?.[0]?.toUpperCase() ?? 'U'}</div>
            <div className="flex-1 min-w-0"><div className="flex items-center gap-2"><span className="text-sm font-semibold text-slate-900 dark:text-white">{review.profiles?.full_name ?? 'User'}</span><span className="text-xs text-amber-500">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><p className="text-xs text-slate-400 mt-0.5">{new Date(review.created_at).toLocaleDateString()}</p></div>
          </div>
          {review.title && <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">{review.title}</p>}
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{review.content}</p>
          {review.helpful_count > 0 && <p className="mt-2 text-xs text-slate-400">{review.helpful_count} found this helpful</p>}
        </CardContent></Card>
      ))}</div>
      : <Card className="shadow-soft"><CardContent className="flex flex-col items-center justify-center py-16 text-center"><Star className="h-12 w-12 text-slate-300 dark:text-slate-700" /><p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">No reviews yet</p><p className="mt-1 text-sm text-slate-500">Complete transactions to earn client reviews.</p></CardContent></Card>}
    </AgentShell>
  );
}
