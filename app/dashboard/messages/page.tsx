'use client';

import { useState, useEffect, useRef } from 'react';
import { DashboardShell } from '@/Frontend/components/dashboard/dashboard-shell';
import { Card, CardContent, CardHeader } from '@/Frontend/components/ui/card';
import { Badge } from '@/Frontend/components/ui/badge';
import { Button } from '@/Frontend/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/Frontend/components/ui/avatar';
import { Input } from '@/Frontend/components/ui/input';
import { Skeleton } from '@/Frontend/components/ui/skeleton';
import { useAuth } from '@/Frontend/contexts/auth-context';
import { fetchConversations, fetchMessageReplies, sendMessageReply, markMessageRead } from '@/Backend/queries';
import { Send, Search, MessageSquare, Loader2, Inbox } from 'lucide-react';

interface Conversation {
  id: string;
  user_id: string;
  recipient_id: string;
  subject: string;
  last_message: string;
  last_message_at: string;
  read: boolean;
  property_id: string | null;
  properties: { title: string; slug: string } | null;
  otherUserName: string;
  otherUserAvatar: string;
  otherUserId: string;
}

interface Reply {
  id: string;
  user_id: string;
  body: string;
  created_at: string;
  senderName: string;
  senderAvatar: string;
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const data = await fetchConversations(user.id);
      setConversations(data as unknown as Conversation[]);
      if (data.length > 0 && !activeConvoId) {
        setActiveConvoId(data[0].id);
      }
      setLoading(false);
    })();
  }, [user]);

  useEffect(() => {
    if (!activeConvoId || !user) return;
    (async () => {
      setLoadingReplies(true);
      const replyData = await fetchMessageReplies(activeConvoId);
      setReplies(replyData as Reply[]);
      setLoadingReplies(false);
      await markMessageRead(activeConvoId);
      setConversations((prev) => prev.map((c) => c.id === activeConvoId ? { ...c, read: true } : c));
    })();
  }, [activeConvoId, user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [replies]);

  const handleSend = async () => {
    if (!message.trim() || !activeConvoId || !user) return;
    setSending(true);
    const body = message.trim();
    setMessage('');
    const { error } = await sendMessageReply(activeConvoId, user.id, body);
    if (error) {
      setMessage(body);
      setSending(false);
      return;
    }
    const replyData = await fetchMessageReplies(activeConvoId);
    setReplies(replyData as Reply[]);
    setConversations((prev) => prev.map((c) =>
      c.id === activeConvoId ? { ...c, last_message: body, last_message_at: new Date().toISOString() } : c
    ));
    setSending(false);
  };

  const filteredConvos = conversations.filter((c) =>
    c.otherUserName.toLowerCase().includes(search.toLowerCase()) ||
    (c.subject ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const activeConvo = conversations.find((c) => c.id === activeConvoId);

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatMsgTime = (dateStr: string) => new Date(dateStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <DashboardShell title="Messages" description="Communicate with buyers, agents, and property owners">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-180px)]">
        <Card className="lg:col-span-1 shadow-soft flex flex-col overflow-hidden">
          <CardHeader className="pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Search conversations..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            {loading ? (
              <div className="space-y-3 p-3">
                {Array.from({ length: 4 }).map((_, i) => <div key={i} className="flex items-start gap-3 p-2"><Skeleton className="h-10 w-10 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-3 w-24" /><Skeleton className="h-2 w-full" /></div></div>)}
              </div>
            ) : filteredConvos.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredConvos.map((convo) => (
                  <button key={convo.id} onClick={() => setActiveConvoId(convo.id)} className={`flex items-start gap-3 w-full p-4 text-left transition-colors ${activeConvoId === convo.id ? 'bg-accent/5' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                    <Avatar className="h-10 w-10 shrink-0">
                      {convo.otherUserAvatar ? <AvatarImage src={convo.otherUserAvatar} alt={convo.otherUserName} /> : null}
                      <AvatarFallback>{convo.otherUserName[0]?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{convo.otherUserName}</p>
                        <span className="text-xs text-slate-400 shrink-0">{formatTime(convo.last_message_at)}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{convo.last_message || 'No messages yet'}</p>
                      {convo.properties && <Badge variant="secondary" className="mt-1.5 text-[10px] font-normal">{convo.properties.title}</Badge>}
                    </div>
                    {!convo.read && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-white shrink-0">New</span>}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Inbox className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                <p className="mt-3 text-sm text-slate-500">No conversations yet.</p>
                <p className="mt-1 text-xs text-slate-400">Messages from property inquiries will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 shadow-soft flex flex-col overflow-hidden">
          {activeConvo ? (
            <>
              <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    {activeConvo.otherUserAvatar ? <AvatarImage src={activeConvo.otherUserAvatar} alt={activeConvo.otherUserName} /> : null}
                    <AvatarFallback>{activeConvo.otherUserName[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{activeConvo.otherUserName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{activeConvo.properties ? `Re: ${activeConvo.properties.title}` : activeConvo.subject || 'Direct message'}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingReplies ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => <div key={i} className="flex gap-3"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-12 w-2/3 rounded-2xl" /></div>)}
                  </div>
                ) : replies.length > 0 ? (
                  replies.map((reply) => {
                    const isOwn = reply.user_id === user?.id;
                    return (
                      <div key={reply.id} className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
                        <Avatar className="h-8 w-8 shrink-0">
                          {reply.senderAvatar ? <AvatarImage src={reply.senderAvatar} alt={reply.senderName} /> : null}
                          <AvatarFallback>{reply.senderName[0]?.toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className={`max-w-[70%] ${isOwn ? 'items-end' : ''}`}>
                          <div className={`rounded-2xl px-4 py-2.5 text-sm ${isOwn ? 'bg-accent text-white rounded-tr-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-tl-sm'}`}>{reply.body}</div>
                          <p className={`mt-1 text-xs text-slate-400 ${isOwn ? 'text-right' : ''}`}>{formatMsgTime(reply.created_at)}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <MessageSquare className="h-10 w-10 text-slate-300 dark:text-slate-700" />
                    <p className="mt-3 text-sm text-slate-500">No messages in this conversation yet.</p>
                    <p className="mt-1 text-xs text-slate-400">Send a message below to start the conversation.</p>
                  </div>
                )}
              </CardContent>
              <div className="border-t border-slate-100 dark:border-slate-800 p-4">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    disabled={sending}
                  />
                  <Button size="icon" onClick={handleSend} disabled={sending || !message.trim()}>
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 text-center">
              {loading ? (
                <div className="space-y-3 w-full max-w-sm px-6">
                  <Skeleton className="h-10 w-full" /><Skeleton className="h-32 w-full" /><Skeleton className="h-10 w-full" />
                </div>
              ) : (
                <>
                  <MessageSquare className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                  <p className="mt-4 text-sm font-medium text-slate-900 dark:text-white">Select a conversation</p>
                  <p className="mt-1 text-sm text-slate-500">Choose a conversation from the list to view messages.</p>
                </>
              )}
            </div>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}
