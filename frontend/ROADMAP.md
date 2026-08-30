# Rwanda Digital Property Marketplace — Roadmap

## ✅ Phase 1: Foundation Tables & Security (COMPLETED)
- Database schema: contacts, site_settings, reviews, property_inquiries, notifications
- RLS policies and admin enforcement
- Auto-update triggers on all mutable tables
- Notification triggers for property inquiries

## ✅ Phase 2: Backend Queries & CMS (COMPLETED)
- Site Settings (CMS) CRUD
- Agent Reviews — fetch & submit
- Blog Post CRUD (Admin)
- FAQ CRUD (Admin)
- Testimonial CRUD (Admin)
- Property Status Management
- Paginated Queries (properties, agents, developers)
- Contacts Management (Admin)
- Account Deletion
- Frontend wiring: Reviews, Pagination, Admin Contacts, Account Deletion

---

## 🚀 Phase 3: Payments, Notifications & Polish

### 3.1 Payment & Subscription Integration
- [ ] Stripe checkout flow for Pro/Enterprise plans
- [ ] Subscription management UI (upgrade, downgrade, cancel)
- [ ] Webhook handler for payment events (invoice.paid, subscription.deleted)
- [ ] Feature gating: limit listings, featured spots, analytics based on plan
- [ ] Agent/developer subscription badges (Free, Pro, Enterprise)
- [ ] Payment history & invoices for users

### 3.2 Email Notification System
- [ ] Email templates (welcome, inquiry received, appointment confirmed, verification approved/rejected)
- [ ] Supabase Edge Functions for transactional email (via Resend/SendGrid)
- [ ] User notification preferences (email, push, in-app)
- [ ] Weekly digest: new listings in saved areas, price drops
- [ ] Admin notifications: new contact submissions, new user registrations

### 3.3 Analytics Dashboard Improvements
- [ ] Agent dashboard: views over time, inquiry conversion rate, top-performing listings
- [ ] Developer dashboard: project views, inquiry trends, buyer demographics
- [ ] Admin dashboard: revenue trends, user growth, popular districts, conversion funnels
- [ ] Property-level analytics: view history, inquiry rate, favorite rate
- [ ] Export analytics as CSV/PDF

### 3.4 Search & Discovery Optimization
- [ ] Full-text search with ranking (title, description, sector, district)
- [ ] Saved search alerts (notify when matching properties are listed)
- [ ] Recently viewed properties
- [ ] Recommended properties based on viewing history
- [ ] Map-based search with draw-your-own-area

### 3.5 Mobile Responsiveness & UX Polish
- [ ] Bottom navigation bar for mobile (Home, Search, Sell, Messages, Profile)
- [ ] Touch-friendly property image carousel
- [ ] Pull-to-refresh on listing pages
- [ ] Offline support for saved/favorited properties
- [ ] PWA manifest and service worker

### 3.6 Admin Features
- [ ] Blog post rich text editor (TipTap/Slate)
- [ ] Testimonial approval workflow
- [ ] Bulk property actions (feature, verify, archive)
- [ ] User impersonation for support
- [ ] Audit log for admin actions

---

## 🔮 Phase 4: Advanced Features (Future)
- [ ] Real-time messaging with WebSocket (Supabase Realtime)
- [ ] Video tour upload and streaming
- [ ] Mortgage calculator integration
- [ ] AI-powered property valuation
- [ ] Multi-language support (Kinyarwanda, French, English)
- [ ] Mobile app (React Native or Capacitor)
