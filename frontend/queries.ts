import { supabase } from './supabase';
import type { Property, Agent, Developer, Testimonial, Notification, NotificationType } from '@/types';

function mapPropertyFromDb(row: Record<string, unknown>): Property {
  const images = (row.images as Array<{ id: string; url: string; alt: string }>) ?? [];
  const amenities = (row.amenities as string[]) ?? [];
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    slug: String(row.slug ?? ''),
    description: String(row.description ?? ''),
    price: Number(row.price ?? 0),
    currency: String(row.currency ?? 'RWF'),
    status: (row.status as Property['status']) ?? 'for-sale',
    type: (row.type as Property['type']) ?? 'apartment',
    bedrooms: Number(row.bedrooms ?? 0),
    bathrooms: Number(row.bathrooms ?? 0),
    landSize: Number(row.plot_size_sqm ?? row.area_sqm ?? 0),
    parking: Number(row.parking ?? 0),
    furnished: Boolean(row.furnished),
    garden: amenities.some((a) => a.toLowerCase().includes('garden')),
    pool: amenities.some((a) => a.toLowerCase().includes('pool')),
    security: amenities.some((a) => a.toLowerCase().includes('security')),
    verified: Boolean(row.verified),
    featured: Boolean(row.featured),
    views: Number(row.views ?? 0),
    district: String(row.district ?? ''),
    sector: String(row.sector ?? ''),
    address: String(row.street ?? ''),
    lat: Number(row.latitude ?? 0),
    lng: Number(row.longitude ?? 0),
    images: images.map((img, i) => ({ id: img.id ?? `img-${i}`, url: img.url, alt: img.alt ?? '' })),
    amenities,
    agentId: String(row.agent_id ?? ''),
    createdAt: String(row.created_at ?? ''),
    listingStatus: 'published',
  };
}

export async function fetchProperties(filters?: {
  status?: string;
  district?: string;
  type?: string;
  featured?: boolean;
  limit?: number;
}): Promise<Property[]> {
  let query = supabase.from('properties').select('*');
  if (filters?.status) query = query.eq('status', filters.status);
  if (filters?.district) query = query.eq('district', filters.district);
  if (filters?.type) query = query.eq('type', filters.type);
  if (filters?.featured) query = query.eq('featured', true);
  query = query.order('created_at', { ascending: false });
  if (filters?.limit) query = query.limit(filters.limit);
  const { data, error } = await query;
  if (error || !data) return [];
  return data.map(mapPropertyFromDb);
}

export async function fetchPropertyBySlug(slug: string): Promise<Property | null> {
  const { data, error } = await supabase.from('properties').select('*').eq('slug', slug).maybeSingle();
  if (error || !data) return null;
  return mapPropertyFromDb(data as Record<string, unknown>);
}

export async function fetchFeaturedProperties(): Promise<Property[]> {
  return fetchProperties({ featured: true, limit: 6 });
}

export async function fetchLatestProperties(limit = 6): Promise<Property[]> {
  return fetchProperties({ limit });
}

export async function fetchSimilarProperties(property: Property, limit = 3): Promise<Property[]> {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('type', property.type)
      .neq('id', property.id)
      .limit(limit);
    if (error || !data) return [];
    return data.map(mapPropertyFromDb);
  } catch {
    return [];
  }
}

function mapAgentFromDb(row: Record<string, unknown>): Agent {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    email: String(row.email ?? ''),
    phone: String(row.phone ?? ''),
    avatar: String(row.avatar_url ?? ''),
    bio: String(row.bio ?? ''),
    agency: String(row.agency ?? ''),
    verified: Boolean(row.verified),
    rating: Number(row.rating ?? 0),
    reviewCount: Number(row.reviews_count ?? 0),
    listingsCount: Number(row.listings_count ?? 0),
    specialization: (row.specialties as string[]) ?? [],
    joinedAt: String(row.created_at ?? '').split('T')[0],
  };
}

export async function fetchAgents(): Promise<Agent[]> {
  const { data, error } = await supabase.from('agents').select('*').order('rating', { ascending: false });
  if (error || !data) return [];
  return data.map(mapAgentFromDb);
}

export async function fetchAgentById(id: string): Promise<Agent | null> {
  const { data, error } = await supabase.from('agents').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return mapAgentFromDb(data as Record<string, unknown>);
}

function mapDeveloperFromDb(row: Record<string, unknown>): Developer {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    logo: String(row.logo_url ?? ''),
    description: String(row.description ?? ''),
    projectsCount: Number(row.projects_count ?? 0),
    verified: Boolean(row.verified),
    website: String(row.website ?? ''),
  };
}

export async function fetchDevelopers(): Promise<Developer[]> {
  const { data, error } = await supabase.from('developers').select('*').order('projects_count', { ascending: false });
  if (error || !data) return [];
  return data.map(mapDeveloperFromDb);
}

export async function fetchDeveloperById(id: string): Promise<Developer | null> {
  const { data, error } = await supabase.from('developers').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return mapDeveloperFromDb(data as Record<string, unknown>);
}

export async function fetchAgentProperties(agentId: string): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('agent_id', agentId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapPropertyFromDb);
}

export async function fetchDeveloperProperties(developerId: string): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('developer_id', developerId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapPropertyFromDb);
}

function mapTestimonialFromDb(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    role: String(row.role ?? ''),
    avatar: String(row.avatar_url ?? ''),
    content: String(row.content ?? ''),
    rating: Number(row.rating ?? 5),
  };
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase.from('testimonials').select('*').eq('published', true).order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapTestimonialFromDb);
}

export async function fetchFavorites(userId: string): Promise<Property[]> {
  const { data: favData, error: favError } = await supabase.from('favorites').select('property_id').eq('user_id', userId);
  if (favError || !favData || favData.length === 0) return [];
  const ids = favData.map((f) => f.property_id);
  const { data: propData, error: propError } = await supabase.from('properties').select('*').in('id', ids);
  if (propError || !propData) return [];
  return propData.map(mapPropertyFromDb);
}

export async function toggleFavorite(userId: string, propertyId: string): Promise<boolean> {
  const { data } = await supabase.from('favorites').select('id').eq('user_id', userId).eq('property_id', propertyId).maybeSingle();
  if (data) {
    await supabase.from('favorites').delete().eq('id', data.id);
    return false;
  }
  await supabase.from('favorites').insert({ user_id: userId, property_id: propertyId });

  // Notify the property owner
  const { data: property } = await supabase
    .from('properties')
    .select('user_id, title, slug')
    .eq('id', propertyId)
    .single();
  if (property && property.user_id !== userId) {
    const { data: favoriterProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', userId)
      .single();
    const favoriterName = favoriterProfile?.full_name ?? 'Someone';
    await createNotification({
      userId: property.user_id,
      type: 'favorite.new',
      title: `${favoriterName} saved your property`,
      body: `${favoriterName} added "${property.title}" to their favorites.`,
      link: `/property/${property.slug}`,
    });
  }

  return true;
}

export async function fetchUserProperties(userId: string): Promise<Property[]> {
  const { data, error } = await supabase.from('properties').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapPropertyFromDb);
}

export async function fetchPropertyById(id: string): Promise<Property | null> {
  const { data, error } = await supabase.from('properties').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  return mapPropertyFromDb(data as Record<string, unknown>);
}

export async function updateProperty(propertyId: string, updates: {
  title?: string;
  description?: string;
  type?: string;
  status?: string;
  price?: number;
  currency?: string;
  district?: string;
  sector?: string;
  street?: string;
  bedrooms?: number;
  bathrooms?: number;
  area_sqm?: number;
  plot_size_sqm?: number;
  furnished?: boolean;
  parking?: number;
  amenities?: string[];
  images?: Array<{ id: string; url: string; alt: string }>;
  verified?: boolean;
  featured?: boolean;
}): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('properties')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', propertyId);
  return { error: error?.message ?? null };
}

export async function fetchNotifications(userId: string) {
  const { data, error } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function fetchUnreadNotificationCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('read', false);
  if (error) return 0;
  return count ?? 0;
}

export async function markNotificationRead(notificationId: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId);
  return { error: error?.message ?? null };
}

export async function markAllNotificationsRead(userId: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);
  return { error: error?.message ?? null };
}

export async function deleteNotification(notificationId: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notificationId);
  return { error: error?.message ?? null };
}

export async function createNotification(input: {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  link?: string;
}): Promise<{ error: string | null; id: string | null }> {
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: input.userId,
      type: input.type,
      title: input.title,
      body: input.body ?? null,
      link: input.link ?? null,
    })
    .select('id')
    .single();
  return { error: error?.message ?? null, id: data?.id ?? null };
}

export async function fetchAppointments(userId: string) {
  const { data, error } = await supabase
    .from('appointments')
    .select('*, properties(title, slug, district, sector, images)')
    .eq('user_id', userId)
    .order('date', { ascending: false });
  if (error || !data) return [];
  // Fetch requester profiles separately (avoids FK dependency)
  const userIds = Array.from(new Set(data.map((a: any) => a.user_id).filter(Boolean)));
  let profileMap = new Map<string, { full_name: string; avatar_url: string | null; email: string | null }>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, email')
      .in('id', userIds);
    profileMap = new Map((profiles ?? []).map((p: any) => [p.id, p]));
  }
  return data.map((a: any) => ({ ...a, profiles: profileMap.get(a.user_id) ?? null }));
}

// Fetch appointments where the user owns the property (incoming requests)
export async function fetchIncomingAppointments(userId: string) {
  const { data: userProperties, error: propError } = await supabase.from('properties').select('id').eq('user_id', userId);
  if (propError || !userProperties || userProperties.length === 0) return [];
  const propertyIds = userProperties.map((p) => p.id);
  const { data, error } = await supabase
    .from('appointments')
    .select('*, properties(title, slug, district, sector, images)')
    .in('property_id', propertyIds)
    .order('date', { ascending: false });
  if (error || !data) return [];
  // Fetch requester profiles separately (avoids FK dependency)
  const userIds = Array.from(new Set(data.map((a: any) => a.user_id).filter(Boolean)));
  let profileMap = new Map<string, { full_name: string; avatar_url: string | null; email: string | null }>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, email')
      .in('id', userIds);
    profileMap = new Map((profiles ?? []).map((p: any) => [p.id, p]));
  }
  return data.map((a: any) => ({ ...a, profiles: profileMap.get(a.user_id) ?? null }));
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: 'confirmed' | 'cancelled' | 'completed'
): Promise<{ error: string | null }> {
  const { data: existing } = await supabase
    .from('appointments')
    .select('user_id, property_id')
    .eq('id', appointmentId)
    .single();

  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', appointmentId);

  if (!error && existing) {
    const { data: property } = await supabase
      .from('properties')
      .select('title, slug')
      .eq('id', existing.property_id)
      .single();
    const propertyTitle = property?.title ?? 'Property';
    const propertySlug = property?.slug ?? '';
    const link = propertySlug ? `/property/${propertySlug}` : '/dashboard/appointments';
    const statusLabels: Record<string, string> = {
      confirmed: 'confirmed',
      cancelled: 'cancelled',
      completed: 'completed',
    };
    await createNotification({
      userId: existing.user_id,
      type: `appointment.${status}`,
      title: `Appointment ${statusLabels[status]}`,
      body: `Your viewing appointment for "${propertyTitle}" has been ${statusLabels[status]}.`,
      link,
    });
  }

  return { error: error?.message ?? null };
}

export async function fetchDocuments(userId: string) {
  const { data, error } = await supabase.from('documents').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function fetchProfile(userId: string) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return null;
  return data;
}

export async function fetchUserStats(userId: string) {
  const [propertiesRes, favoritesRes, appointmentsRes, messagesRes] = await Promise.all([
    supabase.from('properties').select('id, views, created_at').eq('user_id', userId),
    supabase.from('favorites').select('id').eq('user_id', userId),
    supabase.from('appointments').select('id, date, status').eq('user_id', userId),
    supabase.from('messages').select('id, read').or(`user_id.eq.${userId},recipient_id.eq.${userId}`),
  ]);

  const properties = propertiesRes.data ?? [];
  const totalViews = properties.reduce((sum, p) => sum + (Number(p.views) || 0), 0);
  const activeListings = properties.length;
  const totalFavorites = favoritesRes.data?.length ?? 0;
  const upcomingAppointments = (appointmentsRes.data ?? []).filter((a) => new Date(a.date) >= new Date() && a.status !== 'cancelled').length;
  const unreadMessages = (messagesRes.data ?? []).filter((m) => !m.read).length;

  return {
    totalProperties: properties.length,
    activeListings,
    totalViews,
    totalFavorites,
    upcomingAppointments,
    unreadMessages,
    properties,
  };
}

export async function fetchRecentMessages(userId: string, limit = 5) {
  const { data, error } = await supabase
    .from('messages')
    .select('id, user_id, recipient_id, subject, last_message, last_message_at, read')
    .or(`user_id.eq.${userId},recipient_id.eq.${userId}`)
    .order('last_message_at', { ascending: false })
    .limit(limit);
  if (error || !data) return [];

  const otherUserIds = data.map((m) => (m.user_id === userId ? m.recipient_id : m.user_id)).filter(Boolean);
  if (otherUserIds.length === 0) return data;

  const { data: profiles } = await supabase.from('profiles').select('id, full_name, avatar_url').in('id', otherUserIds);
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));

  return data.map((m) => {
    const otherId = m.user_id === userId ? m.recipient_id : m.user_id;
    const profile = profileMap.get(otherId);
    return { ...m, otherUserName: profile?.full_name ?? 'Unknown', otherUserAvatar: profile?.avatar_url ?? '' };
  });
}

export async function fetchUpcomingAppointments(userId: string, limit = 5) {
  const { data, error } = await supabase
    .from('appointments')
    .select('id, date, time, status, notes, property_id, properties(title, slug)')
    .eq('user_id', userId)
    .gte('date', new Date().toISOString().split('T')[0])
    .order('date', { ascending: true })
    .limit(limit);
  if (error || !data) return [];
  return data;
}

export async function createPropertyListing(input: {
  user_id: string;
  title: string;
  slug: string;
  description: string;
  type: string;
  status: string;
  price: number;
  currency: string;
  district: string;
  sector: string;
  street: string;
  bedrooms: number;
  bathrooms: number;
  area_sqm: number;
  furnished: boolean;
  parking: number;
  amenities: string[];
  images: Array<{ id: string; url: string; alt: string }>;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('properties').insert({
    user_id: input.user_id,
    title: input.title,
    slug: input.slug,
    description: input.description,
    type: input.type,
    status: input.status,
    price: input.price,
    currency: input.currency,
    district: input.district,
    sector: input.sector,
    street: input.street,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    area_sqm: input.area_sqm,
    furnished: input.furnished,
    parking: input.parking,
    amenities: input.amenities,
    images: input.images,
  });
  return { error: error?.message ?? null };
}

export async function updateProfileExtended(
  userId: string,
  updates: { full_name?: string; phone?: string; avatar_url?: string; bio?: string; email?: string }
) {
  const { error } = await supabase.from('profiles').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', userId);
  return { error: error?.message ?? null };
}

export async function fetchMessageReplies(messageId: string) {
  const { data, error } = await supabase
    .from('message_replies')
    .select('id, user_id, body, read, created_at')
    .eq('message_id', messageId)
    .order('created_at', { ascending: true });
  if (error || !data) return [];

  const userIds = Array.from(new Set(data.map((r) => r.user_id)));
  const { data: profiles } = await supabase.from('profiles').select('id, full_name, avatar_url').in('id', userIds);
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));

  return data.map((r) => {
    const profile = profileMap.get(r.user_id);
    return { ...r, senderName: profile?.full_name ?? 'Unknown', senderAvatar: profile?.avatar_url ?? '' };
  });
}

export async function sendMessageReply(messageId: string, userId: string, body: string): Promise<{ error: string | null }> {
  const { error: replyError } = await supabase.from('message_replies').insert({
    message_id: messageId,
    user_id: userId,
    body,
  });
  if (replyError) return { error: replyError.message };

  const { error: msgError } = await supabase
    .from('messages')
    .update({ last_message: body, last_message_at: new Date().toISOString(), read: false })
    .eq('id', messageId);

  if (!msgError) {
    // Find the conversation to get the recipient
    const { data: conversation } = await supabase
      .from('messages')
      .select('user_id, recipient_id, subject')
      .eq('id', messageId)
      .single();
    if (conversation) {
      const recipientId = conversation.user_id === userId ? conversation.recipient_id : conversation.user_id;
      if (recipientId) {
        const { data: senderProfile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', userId)
          .single();
        const senderName = senderProfile?.full_name ?? 'Someone';
        const preview = body.length > 80 ? body.slice(0, 80) + '…' : body;
        await createNotification({
          userId: recipientId,
          type: 'message.new',
          title: `New message from ${senderName}`,
          body: preview,
          link: '/dashboard/messages',
        });
      }
    }
  }

  return { error: msgError?.message ?? null };
}

export async function markMessageRead(messageId: string) {
  await supabase.from('messages').update({ read: true }).eq('id', messageId);
}

export async function fetchConversations(userId: string) {
  const { data, error } = await supabase
    .from('messages')
    .select('id, user_id, recipient_id, subject, last_message, last_message_at, read, property_id, properties(title, slug)')
    .or(`user_id.eq.${userId},recipient_id.eq.${userId}`)
    .order('last_message_at', { ascending: false });
  if (error || !data) return [];

  const otherUserIds = data.map((m) => (m.user_id === userId ? m.recipient_id : m.user_id)).filter(Boolean);
  if (otherUserIds.length > 0) {
    const { data: profiles } = await supabase.from('profiles').select('id, full_name, avatar_url').in('id', otherUserIds);
    const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
    return data.map((m) => {
      const otherId = m.user_id === userId ? m.recipient_id : m.user_id;
      const profile = profileMap.get(otherId);
      return { ...m, otherUserName: profile?.full_name ?? 'Unknown', otherUserAvatar: profile?.avatar_url ?? '', otherUserId: otherId };
    });
  }
  return data;
}

export async function createConversation(input: {
  userId: string;
  recipientId: string;
  propertyId?: string;
  subject?: string;
  initialMessage: string;
}): Promise<{ error: string | null; conversationId: string | null }> {
  const existing = await supabase
    .from('messages')
    .select('id')
    .eq('user_id', input.userId)
    .eq('recipient_id', input.recipientId)
    .maybeSingle();

  if (existing.data) {
    const { error } = await sendMessageReply(existing.data.id, input.userId, input.initialMessage);
    return { error: error, conversationId: existing.data.id };
  }

  const { data, error } = await supabase.from('messages').insert({
    user_id: input.userId,
    recipient_id: input.recipientId,
    property_id: input.propertyId ?? null,
    subject: input.subject ?? '',
    last_message: input.initialMessage,
    last_message_at: new Date().toISOString(),
    read: false,
  }).select('id').single();

  if (error) return { error: error.message, conversationId: null };
  return { error: null, conversationId: data.id };
}

export async function createAppointment(input: {
  userId: string;
  propertyId: string;
  agentId?: string;
  date: string;
  time: string;
  notes?: string;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('appointments').insert({
    user_id: input.userId,
    property_id: input.propertyId,
    agent_id: input.agentId ?? null,
    date: input.date,
    time: input.time,
    notes: input.notes ?? null,
    status: 'pending',
  });

  if (!error) {
    // Notify the property owner
    const { data: property } = await supabase
      .from('properties')
      .select('user_id, title, slug')
      .eq('id', input.propertyId)
      .single();
    if (property && property.user_id !== input.userId) {
      const { data: requesterProfile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', input.userId)
        .single();
      const requesterName = requesterProfile?.full_name ?? 'Someone';
      await createNotification({
        userId: property.user_id,
        type: 'appointment.NewRequest',
        title: 'New viewing request',
        body: `${requesterName} requested a viewing for "${property.title}" on ${input.date} at ${input.time}.`,
        link: '/dashboard/appointments',
      });
      // Send email confirmation to the requester
      const { data: ownerProfile } = await supabase
        .from('profiles').select('full_name, email').eq('id', property.user_id).maybeSingle();
      if (ownerProfile?.email) {
        sendEmail('appointment_confirmed', {
          to: ownerProfile.email,
          name: requesterName,
          propertyTitle: property.title,
          date: input.date,
          time: input.time,
        });
      }
    }
  }

  return { error: error?.message ?? null };
}

export async function trackPropertyView(propertyId: string) {
  try {
    await supabase.from('property_analytics').insert({ property_id: propertyId, event_type: 'view' });
  } catch {
    // ignore analytics insert errors
  }
  try {
    await supabase.rpc('increment_property_views', { property_id: propertyId });
  } catch {
    // ignore RPC errors
  }
}

export async function fetchUserAnalytics(userId: string) {
  const { data: properties } = await supabase
    .from('properties')
    .select('id, title, slug, views, created_at, status')
    .eq('user_id', userId)
    .order('views', { ascending: false });

  if (!properties || properties.length === 0) {
    return { totalViews: 0, totalInquiries: 0, totalFavorites: 0, totalAppointments: 0, topProperties: [], viewsByMonth: [], inquiries: [], favoritesCount: 0 };
  }

  const propertyIds = properties.map((p) => p.id);

  let analyticsEvents: { created_at: string }[] = [];
  let favorites: { property_id: string }[] = [];
  let appointments: { id: string; date: string }[] = [];
  let inquiries: { id: string; created_at: string }[] = [];
  try {
    const [analyticsRes, favRes, aptRes, inqRes] = await Promise.all([
      supabase.from('property_analytics').select('created_at').in('property_id', propertyIds),
      supabase.from('favorites').select('property_id').in('property_id', propertyIds),
      supabase.from('appointments').select('id, date').in('property_id', propertyIds),
      supabase.from('inquiries').select('id, created_at').in('property_id', propertyIds),
    ]);
    analyticsEvents = analyticsRes.data ?? [];
    favorites = favRes.data ?? [];
    appointments = aptRes.data ?? [];
    inquiries = inqRes.data ?? [];
  } catch {
    // Tables may not exist yet — return safe defaults
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const viewsByMonth = Array.from({ length: 12 }, (_, i) => ({ month: months[i], views: 0 }));
  analyticsEvents.forEach((e) => {
    const d = new Date(e.created_at);
    if (d.getFullYear() === now.getFullYear()) viewsByMonth[d.getMonth()].views++;
  });

  const topProperties = properties.slice(0, 5).map((p) => ({
    title: p.title,
    slug: p.slug,
    views: Number(p.views) || 0,
    saves: favorites.filter((f) => f.property_id === p.id).length,
  }));

  return {
    totalViews: analyticsEvents.length,
    totalInquiries: inquiries.length,
    totalFavorites: favorites.length,
    totalAppointments: appointments.length,
    topProperties,
    viewsByMonth,
    inquiries,
    favoritesCount: favorites.length,
  };
}

export async function uploadDocument(userId: string, file: File, docName: string, docType: string): Promise<{ error: string | null; url: string | null }> {
  const ext = file.name.split('.').pop() ?? 'file';
  const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, file, { cacheControl: '3600', upsert: false });
  if (uploadError) return { error: uploadError.message, url: null };

  const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
  const url = urlData.publicUrl;

  const { error: dbError } = await supabase.from('documents').insert({
    user_id: userId,
    name: docName,
    type: docType,
    url,
    status: 'pending',
  });
  if (dbError) return { error: dbError.message, url: null };

  return { error: null, url };
}

export async function submitVerification(userId: string) {
  const { error } = await supabase.from('profiles').update({
    verification_status: 'pending',
    verification_submitted_at: new Date().toISOString(),
    verification_rejection_reason: null,
  }).eq('id', userId);
  return { error: error?.message ?? null };
}

export async function uploadVerificationDocument(userId: string, file: File, docName: string): Promise<{ error: string | null }> {
  const ext = file.name.split('.').pop() ?? 'file';
  const filePath = `verification/${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, file, { cacheControl: '3600', upsert: false });
  if (uploadError) return { error: uploadError.message };

  const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
  const { error: dbError } = await supabase.from('documents').insert({
    user_id: userId,
    name: docName,
    type: 'verification',
    url: urlData.publicUrl,
    status: 'pending',
  });
  return { error: dbError?.message ?? null };
}

function getPublicStorageUrl(bucket: string, path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  if (!base) return '';
  // Ensure /public/ is in the path — Supabase getPublicUrl sometimes omits it
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}

export async function uploadPropertyImage(userId: string, file: File): Promise<{ error: string | null; url: string | null }> {
  const ext = file.name.split('.').pop() ?? 'jpg';
  const filePath = `properties/${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  try {
    const { error: uploadError } = await supabase.storage.from('property-images').upload(filePath, file, { cacheControl: '3600', upsert: false });
    if (uploadError) {
      if (uploadError.message?.includes('Bucket not found') || uploadError.message?.includes('404')) {
        return { error: 'Storage bucket not configured. Please run the database migration first.', url: null };
      }
      return { error: uploadError.message, url: null };
    }
    // Build URL manually to guarantee /public/ segment
    const url = getPublicStorageUrl('property-images', filePath);
    return { error: null, url };
  } catch (err) {
    return { error: 'Failed to upload image. Please try again.', url: null };
  }
}

export async function createInquiry(input: {
  userId: string;
  propertyId: string;
  recipientId?: string;
  type: string;
  message: string;
  contactPhone?: string;
  contactEmail?: string;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('inquiries').insert({
    property_id: input.propertyId,
    user_id: input.userId,
    recipient_id: input.recipientId ?? null,
    type: input.type,
    message: input.message,
    contact_phone: input.contactPhone ?? null,
    contact_email: input.contactEmail ?? null,
  });
  if (!error && input.recipientId) {
    // Notify the property owner/agent about the inquiry
    const [{ data: property }, { data: senderProfile }] = await Promise.all([
      supabase.from('properties').select('title').eq('id', input.propertyId).maybeSingle(),
      supabase.from('profiles').select('full_name, email').eq('id', input.userId).maybeSingle(),
    ]);
    const { data: recipientProfile } = await supabase
      .from('profiles').select('full_name, email').eq('id', input.recipientId).maybeSingle();
    if (recipientProfile?.email && property?.title) {
      sendEmail('inquiry_received', {
        to: recipientProfile.email,
        agentName: recipientProfile.full_name ?? 'there',
        propertyTitle: property.title,
        senderName: senderProfile?.full_name ?? 'A user',
      });
    }
  }
  return { error: error?.message ?? null };
}

// Admin queries
export async function fetchAdminStats() {
  const [usersRes, propertiesRes, agentsRes, developersRes, pendingDocsRes, pendingVerifRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('properties').select('id', { count: 'exact', head: true }),
    supabase.from('agents').select('id', { count: 'exact', head: true }),
    supabase.from('developers').select('id', { count: 'exact', head: true }),
    supabase.from('documents').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('verification_status', 'pending'),
  ]);

  return {
    totalUsers: usersRes.count ?? 0,
    totalProperties: propertiesRes.count ?? 0,
    totalAgents: agentsRes.count ?? 0,
    totalDevelopers: developersRes.count ?? 0,
    pendingDocuments: pendingDocsRes.count ?? 0,
    pendingVerifications: pendingVerifRes.count ?? 0,
  };
}

export async function fetchAdminUsers(search?: string, role?: string) {
  let query = supabase.from('profiles').select('id, full_name, email, phone, role, avatar_url, verified, verification_status, created_at').order('created_at', { ascending: false });
  if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
  if (role && role !== 'all') query = query.eq('role', role);
  const { data, error } = await query.limit(100);
  if (error || !data) return [];
  return data;
}

export async function fetchAdminProperties(search?: string) {
  let query = supabase.from('properties').select('id, title, slug, price, currency, type, status, verified, featured, district, sector, images, created_at').order('created_at', { ascending: false });
  if (search) query = query.or(`title.ilike.%${search}%,district.ilike.%${search}%,sector.ilike.%${search}%`);
  const { data, error } = await query.limit(100);
  if (error || !data) return [];
  return data.map((p) => ({
    ...p,
    images: (p.images as Array<{ id: string; url: string; alt: string }>) ?? [],
  }));
}

export async function fetchAdminVerifications() {
  const [docsRes, profilesRes] = await Promise.all([
    supabase.from('documents').select('id, user_id, name, type, url, status, rejection_reason, created_at').eq('status', 'pending').order('created_at', { ascending: false }),
    supabase.from('profiles').select('id, full_name, email, role, avatar_url, verification_status, verification_submitted_at, verification_rejection_reason').eq('verification_status', 'pending').order('verification_submitted_at', { ascending: false }),
  ]);

  const docs = docsRes.data ?? [];
  const profiles = profilesRes.data ?? [];

  const userIds = Array.from(new Set(docs.map((d) => d.user_id)));
  let docProfileMap = new Map<string, { full_name: string; email: string }>();
  if (userIds.length > 0) {
    const { data: docProfiles } = await supabase.from('profiles').select('id, full_name, email').in('id', userIds);
    docProfileMap = new Map((docProfiles ?? []).map((p) => [p.id, p]));
  }

  return {
    documents: docs.map((d) => ({ ...d, userProfile: docProfileMap.get(d.user_id) })),
    profiles,
  };
}

export async function approveDocument(docId: string) {
  const { data: existing } = await supabase.from('documents').select('user_id, name').eq('id', docId).single();
  const { error } = await supabase.from('documents').update({ status: 'approved', rejection_reason: null }).eq('id', docId);
  if (!error && existing) {
    await createNotification({
      userId: existing.user_id,
      type: 'document.approved',
      title: 'Document approved',
      body: `Your document "${existing.name}" has been verified.`,
      link: '/dashboard/documents',
    });
  }
  return { error: error?.message ?? null };
}

export async function rejectDocument(docId: string, reason: string) {
  const { data: existing } = await supabase.from('documents').select('user_id, name').eq('id', docId).single();
  const { error } = await supabase.from('documents').update({ status: 'rejected', rejection_reason: reason }).eq('id', docId);
  if (!error && existing) {
    await createNotification({
      userId: existing.user_id,
      type: 'document.rejected',
      title: 'Document rejected',
      body: `Your document "${existing.name}" was rejected: ${reason}`,
      link: '/dashboard/documents',
    });
  }
  return { error: error?.message ?? null };
}

export async function approveUserVerification(userId: string) {
  const { error } = await supabase.from('profiles').update({
    verification_status: 'verified',
    verified: true,
    verification_rejection_reason: null,
  }).eq('id', userId);
  if (!error) {
    await createNotification({
      userId,
      type: 'verification.approved',
      title: 'Verification approved',
      body: 'Your account has been verified. You now have a verified badge on your profile.',
      link: '/dashboard/verification',
    });
    const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', userId).maybeSingle();
    if (profile?.email) {
      sendEmail('verification_approved', { to: profile.email, name: profile.full_name ?? 'there' });
    }
  }
  return { error: error?.message ?? null };
}

export async function rejectUserVerification(userId: string, reason: string) {
  const { error } = await supabase.from('profiles').update({
    verification_status: 'rejected',
    verified: false,
    verification_rejection_reason: reason,
  }).eq('id', userId);
  if (!error) {
    await createNotification({
      userId,
      type: 'verification.rejected',
      title: 'Verification rejected',
      body: `Your verification was rejected: ${reason}`,
      link: '/dashboard/verification',
    });
    const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', userId).maybeSingle();
    if (profile?.email) {
      sendEmail('verification_rejected', { to: profile.email, name: profile.full_name ?? 'there', reason });
    }
  }
  return { error: error?.message ?? null };
}

export async function toggleUserSuspension(userId: string, currentStatus: string) {
  const newStatus = currentStatus === 'suspended' ? 'buyer' : 'suspended';
  const { error } = await supabase.from('profiles').update({ role: newStatus }).eq('id', userId);
  return { error: error?.message ?? null };
}

export async function togglePropertyVerified(propertyId: string, currentVerified: boolean) {
  const { data: property } = await supabase
    .from('properties')
    .select('user_id, title')
    .eq('id', propertyId)
    .single();
  const newVerified = !currentVerified;
  const { error } = await supabase.from('properties').update({ verified: newVerified }).eq('id', propertyId);
  if (!error && property) {
    if (newVerified) {
      await createNotification({
        userId: property.user_id,
        type: 'property.verified',
        title: 'Property verified',
        body: `Your listing "${property.title}" has been verified by an admin.`,
        link: '/dashboard/properties',
      });
    }
  }
  return { error: error?.message ?? null };
}

export async function deleteProperty(propertyId: string) {
  const { error } = await supabase.from('properties').delete().eq('id', propertyId);
  return { error: error?.message ?? null };
}

export async function fetchAdminAppointments() {
  const { data, error } = await supabase
    .from('appointments')
    .select('id, date, time, status, notes, user_id, property_id, properties(title, slug)')
    .order('date', { ascending: false })
    .limit(50);
  if (error || !data) return [];

  const userIds = Array.from(new Set(data.map((a) => a.user_id)));
  let userMap = new Map<string, { full_name: string; email: string }>();
  if (userIds.length > 0) {
    const { data: userProfiles } = await supabase.from('profiles').select('id, full_name, email').in('id', userIds);
    userMap = new Map((userProfiles ?? []).map((p) => [p.id, p]));
  }
  return data.map((a) => ({ ...a, userProfile: userMap.get(a.user_id) }));
}

export async function fetchAdminMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select('id, user_id, recipient_id, subject, last_message, last_message_at, read')
    .order('last_message_at', { ascending: false })
    .limit(50);
  if (error || !data) return [];

  const userIds = Array.from(new Set(data.flatMap((m) => [m.user_id, m.recipient_id].filter(Boolean))));
  let userMap = new Map<string, { full_name: string; email: string }>();
  if (userIds.length > 0) {
    const { data: userProfiles } = await supabase.from('profiles').select('id, full_name, email').in('id', userIds);
    userMap = new Map((userProfiles ?? []).map((p) => [p.id, p]));
  }
  return data.map((m) => ({
    ...m,
    senderProfile: userMap.get(m.user_id),
    recipientProfile: userMap.get(m.recipient_id),
  }));
}

export async function fetchAdminFaqs() {
  const { data, error } = await supabase.from('faqs').select('*').order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function fetchAdminTestimonials() {
  const { data, error } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function fetchAdminBlogPosts() {
  const { data, error } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function fetchAdminNotifications() {
  const { data, error } = await supabase.from('notifications').select('id, user_id, title, message, read, created_at').order('created_at', { ascending: false }).limit(50);
  if (error || !data) return [];
  return data;
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('contacts')
    .insert({
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
    });
  if (!error) {
    // Notify admin about new contact submission
    sendEmail('new_contact_submission', {
      to: process.env.ADMIN_EMAIL ?? 'admin@rwandaprop.rw',
      senderName: input.name,
      subject: input.subject,
    });
  }
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 2: Site Settings (CMS)
// ============================================================================

export async function fetchSiteSettings(category?: string): Promise<Array<{ id: string; key: string; value: unknown; category: string; description: string | null }>> {
  let query = supabase.from('site_settings').select('*').order('key');
  if (category) query = query.eq('category', category);
  const { data, error } = await query;
  if (error || !data) return [];
  return data;
}

export async function updateSiteSettingsBulk(settings: Array<{ key: string; value: unknown }>): Promise<{ error: string | null }> {
  const rows = settings.map((s) => ({
    key: s.key,
    value: s.value,
    updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase
    .from('site_settings')
    .upsert(rows, { onConflict: 'key' });
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 2: Reviews (Agent Reviews)
// ============================================================================

export async function fetchAgentReviews(agentId: string) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, rating, title, content, helpful_count, created_at, user_id, profiles(full_name, avatar_url)')
    .eq('agent_id', agentId)
    .eq('published', true)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function submitAgentReview(input: {
  agentId: string;
  userId: string;
  rating: number;
  title?: string;
  content: string;
  propertyId?: string;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('reviews').insert({
    agent_id: input.agentId,
    user_id: input.userId,
    rating: input.rating,
    title: input.title ?? null,
    content: input.content,
    property_id: input.propertyId ?? null,
  });
  if (!error) {
    const { data: allReviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('agent_id', input.agentId)
      .eq('published', true);
    if (allReviews && allReviews.length > 0) {
      const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
      await supabase
        .from('agents')
        .update({ rating: Math.round(avg * 10) / 10, reviews_count: allReviews.length })
        .eq('id', input.agentId);
    }
  }
  return { error: error?.message ?? null };
}

// ============================================================================
// ============================================================================
// PHASE 2: Blog Post CRUD (Admin)
// ============================================================================

export async function fetchAllBlogPosts() {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function createBlogPost(input: {
  userId: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  imageUrl?: string;
  status?: string;
}): Promise<{ error: string | null; id: string | null }> {
  const { data, error } = await supabase
    .from('blog_posts')
    .insert({
      user_id: input.userId,
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt ?? null,
      content: input.content ?? null,
      image_url: input.imageUrl ?? null,
      status: input.status ?? 'draft',
      published_at: input.status === 'published' ? new Date().toISOString() : null,
    })
    .select('id')
    .single();
  return { error: error?.message ?? null, id: data?.id ?? null };
}

export async function updateBlogPost(postId: string, updates: {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  image_url?: string;
  status?: string;
}): Promise<{ error: string | null }> {
  const payload: Record<string, unknown> = { ...updates };
  if (updates.status === 'published') {
    payload.published_at = new Date().toISOString();
  }
  const { error } = await supabase.from('blog_posts').update(payload).eq('id', postId);
  return { error: error?.message ?? null };
}

export async function deleteBlogPost(postId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('blog_posts').delete().eq('id', postId);
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 2: FAQ CRUD (Admin)
// ============================================================================

export async function fetchAllFaqs() {
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .order('sort_order')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data;
}

export async function createFaq(input: {
  question: string;
  answer: string;
  sort_order?: number;
}): Promise<{ error: string | null; id: string | null }> {
  const { data, error } = await supabase
    .from('faqs')
    .insert({ question: input.question, answer: input.answer, sort_order: input.sort_order ?? 0 })
    .select('id')
    .single();
  return { error: error?.message ?? null, id: data?.id ?? null };
}

export async function updateFaq(faqId: string, updates: {
  question?: string;
  answer?: string;
  sort_order?: number;
  published?: boolean;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('faqs').update(updates).eq('id', faqId);
  return { error: error?.message ?? null };
}

export async function deleteFaq(faqId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('faqs').delete().eq('id', faqId);
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 2: Testimonial CRUD (Admin)
// ============================================================================

export async function createTestimonial(input: {
  name: string;
  role?: string;
  content: string;
  rating?: number;
  avatar_url?: string;
}): Promise<{ error: string | null; id: string | null }> {
  const { data, error } = await supabase
    .from('testimonials')
    .insert({
      name: input.name,
      role: input.role ?? null,
      content: input.content,
      rating: input.rating ?? 5,
      avatar_url: input.avatar_url ?? null,
    })
    .select('id')
    .single();
  return { error: error?.message ?? null, id: data?.id ?? null };
}

export async function updateTestimonial(testimonialId: string, updates: {
  name?: string;
  role?: string;
  content?: string;
  rating?: number;
  avatar_url?: string;
  published?: boolean;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('testimonials').update(updates).eq('id', testimonialId);
  return { error: error?.message ?? null };
}

export async function deleteTestimonial(testimonialId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('testimonials').delete().eq('id', testimonialId);
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 2: Property Status Management
// ============================================================================

export async function updatePropertyStatus(
  propertyId: string,
  status: 'for-sale' | 'for-rent' | 'sold' | 'rented'
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('properties')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', propertyId);
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 2: Paginated Queries
// ============================================================================

export async function fetchPropertiesPaginated(filters?: {
  status?: string;
  district?: string;
  type?: string;
  featured?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  page?: number;
  pageSize?: number;
}): Promise<{ properties: Property[]; total: number; page: number; pageSize: number; totalPages: number }> {
  const page = filters?.page ?? 1;
  const pageSize = filters?.pageSize ?? 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from('properties').select('*', { count: 'exact' });
  if (filters?.status) query = query.eq('status', filters.status);
  if (filters?.district) query = query.eq('district', filters.district);
  if (filters?.type) query = query.eq('type', filters.type);
  if (filters?.featured) query = query.eq('featured', true);
  if (filters?.minPrice) query = query.gte('price', filters.minPrice);
  if (filters?.maxPrice) query = query.lte('price', filters.maxPrice);
  if (filters?.bedrooms) query = query.gte('bedrooms', filters.bedrooms);
  if (filters?.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,sector.ilike.%${filters.search}%,district.ilike.%${filters.search}%`);
  }
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error || !data) return { properties: [], total: 0, page, pageSize, totalPages: 0 };
  return {
    properties: data.map(mapPropertyFromDb),
    total: count ?? 0,
    page,
    pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  };
}

export async function fetchAgentsPaginated(options?: {
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ agents: Agent[]; total: number; page: number; pageSize: number; totalPages: number }> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from('agents').select('*', { count: 'exact' });
  if (options?.search) query = query.or(`name.ilike.%${options.search}%,agency.ilike.%${options.search}%`);
  query = query.order('rating', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error || !data) return { agents: [], total: 0, page, pageSize, totalPages: 0 };
  return {
    agents: data.map(mapAgentFromDb),
    total: count ?? 0,
    page, pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  };
}

export async function fetchDevelopersPaginated(options?: {
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ developers: Developer[]; total: number; page: number; pageSize: number; totalPages: number }> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from('developers').select('*', { count: 'exact' });
  if (options?.search) query = query.or(`name.ilike.%${options.search}%,description.ilike.%${options.search}%`);
  query = query.order('projects_count', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error || !data) return { developers: [], total: 0, page, pageSize, totalPages: 0 };
  return {
    developers: data.map(mapDeveloperFromDb),
    total: count ?? 0,
    page, pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  };
}

// ============================================================================
// PHASE 2: Contacts Management (Admin)
// ============================================================================

export async function fetchContactsPaginated(options?: {
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from('contacts').select('*', { count: 'exact' });
  if (options?.status) query = query.eq('status', options.status);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error || !data) return { contacts: [], total: 0, page, pageSize, totalPages: 0 };
  return {
    contacts: data,
    total: count ?? 0,
    page, pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  };
}

export async function updateContactStatus(contactId: string, status: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('contacts')
    .update({ status, replied_at: status === 'replied' ? new Date().toISOString() : undefined })
    .eq('id', contactId);
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 2: Account Deletion
// ============================================================================

export async function deleteAccount(userId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('profiles').delete().eq('id', userId);
  return { error: error?.message ?? null };
}

// ============================================================================
// PHASE 3: Subscriptions & Payments
// ============================================================================

export type PlanId = 'free' | 'pro' | 'enterprise';

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: PlanId;
  status: string;
  amount: number;
  currency: string;
  payment_method: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
  expires_at: string | null;
  updated_at: string;
}

export async function fetchUserSubscription(userId: string): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as Subscription;
}

export async function createCheckoutSession(userId: string, planId: PlanId): Promise<{ url: string | null; error: string | null }> {
  const res = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, planId }),
  });
  const data = await res.json();
  if (data.error) return { url: null, error: data.error };
  return { url: data.url ?? null, error: null };
}

export async function cancelSubscription(userId: string): Promise<{ error: string | null }> {
  const res = await fetch('/api/stripe/subscription', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, action: 'cancel' }),
  });
  const data = await res.json();
  return { error: data.error ?? null };
}

// ============================================================================
// PHASE 3: Feature Gating
// ============================================================================

export const PLAN_LIMITS: Record<PlanId, { maxListings: number; featuredListings: boolean; advancedAnalytics: boolean; priorityPlacement: boolean }> = {
  free:       { maxListings: 3,   featuredListings: false, advancedAnalytics: false, priorityPlacement: false },
  pro:        { maxListings: 20,  featuredListings: true,  advancedAnalytics: true,  priorityPlacement: true  },
  enterprise: { maxListings: -1,  featuredListings: true,  advancedAnalytics: true,  priorityPlacement: true  }, // -1 = unlimited
};

export async function checkFeatureAccess(userId: string, feature: keyof typeof PLAN_LIMITS.free): Promise<{ allowed: boolean; plan: PlanId }> {
  const sub = await fetchUserSubscription(userId);
  const plan: PlanId = sub?.plan_id ?? 'free';
  const limits = PLAN_LIMITS[plan];
  return { allowed: limits[feature] === true || limits[feature] === -1, plan };
}

export async function checkListingQuota(userId: string): Promise<{ allowed: boolean; current: number; max: number; plan: PlanId }> {
  const sub = await fetchUserSubscription(userId);
  const plan: PlanId = sub?.plan_id ?? 'free';
  const limits = PLAN_LIMITS[plan];
  const { count } = await supabase
    .from('properties')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  const current = count ?? 0;
  return { allowed: limits.maxListings === -1 || current < limits.maxListings, current, max: limits.maxListings, plan };
}

// ============================================================================
// PHASE 3: Email Notifications
// ============================================================================

type EmailType =
  | 'welcome'
  | 'inquiry_received'
  | 'appointment_confirmed'
  | 'verification_approved'
  | 'verification_rejected'
  | 'new_contact_submission'
  | 'subscription_upgraded';

interface EmailParams {
  to: string;
  name?: string;
  agentName?: string;
  propertyTitle?: string;
  senderName?: string;
  date?: string;
  time?: string;
  reason?: string;
  subject?: string;
  planName?: string;
}

export async function sendEmail(type: EmailType, params: EmailParams): Promise<{ error: string | null }> {
  try {
    const res = await fetch('/api/emails/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...params }),
    });
    const data = await res.json();
    if (data.error) return { error: data.error };
    return { error: null };
  } catch (err: unknown) {
    // Don't let email failures block the main flow
    console.error('[sendEmail] Failed:', err);
    return { error: null };
  }
}

// ============================================================================
// Property Seeker: Inquiry to Property Owner
// ============================================================================

export async function createSeekerInquiry(input: {
  userId: string;
  propertyId: string;
  recipientId: string;
  message: string;
  contactPhone?: string;
  contactEmail?: string;
  interestType: 'buy' | 'rent';
}): Promise<{ error: string | null }> {
  // Create the inquiry
  const { error } = await supabase.from('inquiries').insert({
    property_id: input.propertyId,
    user_id: input.userId,
    recipient_id: input.recipientId,
    type: input.interestType === 'buy' ? 'purchase' : 'rental',
    message: input.message,
    contact_phone: input.contactPhone ?? null,
    contact_email: input.contactEmail ?? null,
  });

  if (!error) {
    // Notify the property owner about the inquiry
    const [{ data: property }, { data: seekerProfile }, { data: ownerProfile }] = await Promise.all([
      supabase.from('properties').select('title, slug').eq('id', input.propertyId).maybeSingle(),
      supabase.from('profiles').select('full_name, email, phone').eq('id', input.userId).maybeSingle(),
      supabase.from('profiles').select('full_name, email').eq('id', input.recipientId).maybeSingle(),
    ]);

    const propertyTitle = property?.title ?? 'Property';
    const propertySlug = property?.slug ?? '';
    const seekerName = seekerProfile?.full_name ?? 'A user';
    const seekerEmail = seekerProfile?.email ?? '';
    const seekerPhone = seekerProfile?.phone ?? '';

    // Notify the property owner
    if (input.recipientId) {
      await createNotification({
        userId: input.recipientId,
        type: 'message.new',
        title: `New ${input.interestType === 'buy' ? 'purchase' : 'rental'} inquiry`,
        body: `${seekerName} is interested in your property "${propertyTitle}". They want to ${input.interestType === 'buy' ? 'buy' : 'rent'} it.`,
        link: propertySlug ? `/property/${propertySlug}` : '/dashboard/messages',
      });
    }

    // Notify all platform admins so they can follow up about payment
    const { data: adminProfiles } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .eq('role', 'admin');

    if (adminProfiles && adminProfiles.length > 0) {
      for (const admin of adminProfiles) {
        await createNotification({
          userId: admin.id,
          type: 'system',
          title: `New property inquiry — follow up required`,
          body: `${seekerName} (${seekerEmail || seekerPhone || 'no contact'}) wants to ${input.interestType === 'buy' ? 'buy' : 'rent'} "${propertyTitle}". Please follow up about platform fees and payment.`,
          link: '/admin/contacts',
        });
      }

      // Send email to admin(s)
      if (ownerProfile?.email) {
        sendEmail('inquiry_received', {
          to: ownerProfile.email,
          agentName: ownerProfile.full_name ?? 'there',
          propertyTitle,
          senderName: seekerName,
        });
      }
    }

    // Also notify the seeker that their inquiry was sent
    await createNotification({
      userId: input.userId,
      type: 'system',
      title: 'Inquiry sent successfully',
      body: `Your ${input.interestType === 'buy' ? 'purchase' : 'rental'} inquiry for "${propertyTitle}" has been sent. Our team will follow up with you shortly.`,
      link: propertySlug ? `/property/${propertySlug}` : '/dashboard',
    });
  }

  return { error: error?.message ?? null };
}

// ============================================================================
// Seeker Dashboard Stats
// ============================================================================

export async function fetchSeekerStats(userId: string) {
  const [favRes, inqRes, aptRes] = await Promise.all([
    supabase.from('favorites').select('id').eq('user_id', userId),
    supabase.from('inquiries').select('id, type, created_at').eq('user_id', userId),
    supabase.from('appointments').select('id, date, status').eq('user_id', userId),
  ]);

  const inquiries = inqRes.data ?? [];
  const appointments = aptRes.data ?? [];

  return {
    totalFavorites: favRes.data?.length ?? 0,
    totalInquiries: inquiries.length,
    upcomingAppointments: appointments.filter((a) => new Date(a.date) >= new Date() && a.status !== 'cancelled').length,
  };
}

// ============================================================================
// Developer Panel Queries
// ============================================================================

export async function fetchDeveloperStats(userId: string) {
  const [propertiesRes, favRes, aptRes, inqRes, msgRes] = await Promise.all([
    supabase.from('properties').select('id, views, status, price, currency, created_at').eq('user_id', userId),
    supabase.from('favorites').select('id, property_id').in('property_id', (
      // Sub-query: get user's property IDs
      (await supabase.from('properties').select('id').eq('user_id', userId)).data?.map((p) => p.id) ?? []
    )),
    supabase.from('appointments').select('id, date, status, property_id').in('property_id', (
      (await supabase.from('properties').select('id').eq('user_id', userId)).data?.map((p) => p.id) ?? []
    )),
    supabase.from('inquiries').select('id, type, created_at, property_id').in('property_id', (
      (await supabase.from('properties').select('id').eq('user_id', userId)).data?.map((p) => p.id) ?? []
    )),
    supabase.from('messages').select('id, read').or(`user_id.eq.${userId},recipient_id.eq.${userId}`),
  ]);

  const properties = propertiesRes.data ?? [];
  const totalViews = properties.reduce((sum, p) => sum + (Number(p.views) || 0), 0);
  const unreadMessages = (msgRes.data ?? []).filter((m) => !m.read).length;
  const upcomingAppointments = (aptRes.data ?? []).filter((a) => new Date(a.date) >= new Date() && a.status !== 'cancelled').length;

  return {
    totalProperties: properties.length,
    totalViews,
    totalFavorites: favRes.data?.length ?? 0,
    totalInquiries: (inqRes.data ?? []).length,
    upcomingAppointments,
    unreadMessages,
    properties,
  };
}

export async function fetchDeveloperLeads(userId: string) {
  // Get all property IDs owned by this developer
  const { data: props } = await supabase.from('properties').select('id').eq('user_id', userId);
  const propertyIds = props?.map((p) => p.id) ?? [];
  if (propertyIds.length === 0) return [];

  const { data, error } = await supabase
    .from('inquiries')
    .select('id, type, message, contact_phone, contact_email, created_at, property_id, user_id, properties(title, slug, district)')
    .in('property_id', propertyIds)
    .order('created_at', { ascending: false });
  if (error || !data) return [];

  // Fetch user profiles for the leads
  const userIds = Array.from(new Set(data.map((i: any) => i.user_id).filter(Boolean)));
  let profileMap = new Map<string, { full_name: string; email: string; phone: string | null; avatar_url: string | null }>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase.from('profiles').select('id, full_name, email, phone, avatar_url').in('id', userIds);
    profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  }

  return data.map((i: any) => ({
    ...i,
    userProfile: profileMap.get(i.user_id) ?? null,
  }));
}

export async function fetchDeveloperProjectStats(userId: string) {
  const { data: properties } = await supabase
    .from('properties')
    .select('id, status, views, price, created_at')
    .eq('user_id', userId);

  if (!properties || properties.length === 0) {
    return { totalProjects: 0, totalUnits: 0, forSale: 0, forRent: 0, totalViews: 0 };
  }

  return {
    totalProjects: 1, // Developer entity is one project/company
    totalUnits: properties.length,
    forSale: properties.filter((p) => p.status === 'for-sale').length,
    forRent: properties.filter((p) => p.status === 'for-rent').length,
    totalViews: properties.reduce((sum, p) => sum + (Number(p.views) || 0), 0),
  };
}

// ============================================================================
// Agent Panel Queries
// ============================================================================

export async function fetchAgentStats(userId: string) {
  const [propertiesRes, favRes, aptRes, msgRes, revRes] = await Promise.all([
    supabase.from('properties').select('id, views, status, price, currency, created_at').eq('user_id', userId),
    supabase.from('favorites').select('id').in('property_id', (
      (await supabase.from('properties').select('id').eq('user_id', userId)).data?.map((p) => p.id) ?? []
    )),
    supabase.from('appointments').select('id, date, status').eq('user_id', userId),
    supabase.from('messages').select('id, read').or(`user_id.eq.${userId},recipient_id.eq.${userId}`),
    supabase.from('reviews').select('id, rating').eq('agent_id', userId).eq('published', true),
  ]);

  const properties = propertiesRes.data ?? [];
  const totalViews = properties.reduce((sum, p) => sum + (Number(p.views) || 0), 0);
  const reviews = revRes.data ?? [];
  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / reviews.length : 0;
  const unreadMessages = (msgRes.data ?? []).filter((m) => !m.read).length;
  const upcomingAppointments = (aptRes.data ?? []).filter((a) => new Date(a.date) >= new Date() && a.status !== 'cancelled').length;

  return {
    totalListings: properties.length,
    totalViews,
    totalFavorites: favRes.data?.length ?? 0,
    avgRating: Math.round(avgRating * 10) / 10,
    totalReviews: reviews.length,
    upcomingAppointments,
    unreadMessages,
  };
}

export async function fetchAgentClients(userId: string) {
  // Get all property IDs owned by this agent
  const { data: props } = await supabase.from('properties').select('id').eq('user_id', userId);
  const propertyIds = props?.map((p) => p.id) ?? [];
  if (propertyIds.length === 0) return [];

  const { data, error } = await supabase
    .from('inquiries')
    .select('id, type, message, created_at, user_id, properties(title, slug)')
    .in('property_id', propertyIds)
    .order('created_at', { ascending: false });
  if (error || !data) return [];

  const userIds = Array.from(new Set(data.map((i: any) => i.user_id).filter(Boolean)));
  let profileMap = new Map<string, { full_name: string; email: string; phone: string | null; avatar_url: string | null }>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase.from('profiles').select('id, full_name, email, phone, avatar_url').in('id', userIds);
    profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  }

  return data.map((i: any) => ({
    ...i,
    userProfile: profileMap.get(i.user_id) ?? null,
  }));
}
