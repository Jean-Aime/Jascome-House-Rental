/*
# Notification Triggers Migration

## Overview
Creates PostgreSQL trigger functions that automatically generate notifications
when key events occur in the database. These triggers act as a safety net
alongside the frontend-side notification generation.

## Triggers Created
1. `on_appointment_insert` - Notifies property owner when someone books a viewing
2. `on_appointment_update` - Notifies requester when appointment status changes
3. `on_message_reply_insert` - Notifies conversation participant of new reply
4. `on_favorite_insert` - Notifies property owner when someone saves their listing
5. `on_property_verified` - Notifies property owner when property is verified
6. `on_document_status_change` - Notifies user when document is approved/rejected

## Notes
- Uses `SECURITY DEFINER` to ensure triggers can insert notifications
- Checks that the actor is not the same as the target user (no self-notifications)
- Uses `COALESCE` for nullable fields to prevent NULL titles
*/

-- Helper function: Create a notification (used by all triggers)
CREATE OR REPLACE FUNCTION create_notification_for_user(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_body text DEFAULT NULL,
  p_link text DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  INSERT INTO notifications (user_id, type, title, body, link)
  VALUES (p_user_id, p_type, p_title, p_body, p_link);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. Appointment Insert: Notify property owner when someone books a viewing
CREATE OR REPLACE FUNCTION on_appointment_insert()
RETURNS trigger AS $$
DECLARE
  v_property record;
  v_requester_name text;
BEGIN
  -- Get property info
  SELECT user_id, title, slug INTO v_property
  FROM properties WHERE id = NEW.property_id;

  IF v_property IS NULL OR v_property.user_id = NEW.user_id THEN
    RETURN NEW;
  END IF;

  -- Get requester name
  SELECT full_name INTO v_requester_name
  FROM profiles WHERE id = NEW.user_id;

  PERFORM create_notification_for_user(
    v_property.user_id,
    'appointment.NewRequest',
    'New viewing request',
    COALESCE(v_requester_name, 'Someone') || ' requested a viewing for "' || v_property.title || '" on ' || NEW.date || ' at ' || NEW.time || '.',
    '/dashboard/appointments'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_appointment_insert ON appointments;
CREATE TRIGGER on_appointment_insert
  AFTER INSERT ON appointments
  FOR EACH ROW
  EXECUTE FUNCTION on_appointment_insert();

-- 2. Appointment Update: Notify requester when appointment status changes
CREATE OR REPLACE FUNCTION on_appointment_update()
RETURNS trigger AS $$
DECLARE
  v_property record;
  v_status_label text;
BEGIN
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  -- Get property info
  SELECT title, slug INTO v_property
  FROM properties WHERE id = NEW.property_id;

  v_status_label := CASE NEW.status
    WHEN 'confirmed' THEN 'confirmed'
    WHEN 'cancelled' THEN 'cancelled'
    WHEN 'completed' THEN 'completed'
    ELSE NEW.status
  END;

  PERFORM create_notification_for_user(
    NEW.user_id,
    'appointment.' || NEW.status,
    'Appointment ' || v_status_label,
    'Your viewing appointment for "' || COALESCE(v_property.title, 'Property') || '" has been ' || v_status_label || '.',
    CASE WHEN v_property.slug IS NOT NULL THEN '/property/' || v_property.slug ELSE '/dashboard/appointments' END
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_appointment_update ON appointments;
CREATE TRIGGER on_appointment_update
  AFTER UPDATE ON appointments
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION on_appointment_update();

-- 3. Message Reply Insert: Notify the other conversation participant
CREATE OR REPLACE FUNCTION on_message_reply_insert()
RETURNS trigger AS $$
DECLARE
  v_conversation record;
  v_recipient_id uuid;
  v_sender_name text;
  v_preview text;
BEGIN
  -- Get conversation info
  SELECT user_id, recipient_id INTO v_conversation
  FROM messages WHERE id = NEW.message_id;

  IF v_conversation IS NULL THEN
    RETURN NEW;
  END IF;

  -- Determine recipient (the other party)
  IF v_conversation.user_id = NEW.user_id THEN
    v_recipient_id := v_conversation.recipient_id;
  ELSE
    v_recipient_id := v_conversation.user_id;
  END IF;

  IF v_recipient_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Get sender name
  SELECT full_name INTO v_sender_name
  FROM profiles WHERE id = NEW.user_id;

  -- Create preview
  v_preview := LEFT(NEW.body, 80);
  IF LENGTH(NEW.body) > 80 THEN
    v_preview := v_preview || '…';
  END IF;

  PERFORM create_notification_for_user(
    v_recipient_id,
    'message.new',
    'New message from ' || COALESCE(v_sender_name, 'Someone'),
    v_preview,
    '/dashboard/messages'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_message_reply_insert ON message_replies;
CREATE TRIGGER on_message_reply_insert
  AFTER INSERT ON message_replies
  FOR EACH ROW
  EXECUTE FUNCTION on_message_reply_insert();

-- 4. Favorite Insert: Notify property owner when someone saves their listing
CREATE OR REPLACE FUNCTION on_favorite_insert()
RETURNS trigger AS $$
DECLARE
  v_property record;
  v_favoriter_name text;
BEGIN
  -- Get property info
  SELECT user_id, title, slug INTO v_property
  FROM properties WHERE id = NEW.property_id;

  IF v_property IS NULL OR v_property.user_id = NEW.user_id THEN
    RETURN NEW;
  END IF;

  -- Get favoriter name
  SELECT full_name INTO v_favoriter_name
  FROM profiles WHERE id = NEW.user_id;

  PERFORM create_notification_for_user(
    v_property.user_id,
    'favorite.new',
    COALESCE(v_favoriter_name, 'Someone') || ' saved your property',
    COALESCE(v_favoriter_name, 'Someone') || ' added "' || v_property.title || '" to their favorites.',
    CASE WHEN v_property.slug IS NOT NULL THEN '/property/' || v_property.slug ELSE NULL END
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_favorite_insert ON favorites;
CREATE TRIGGER on_favorite_insert
  AFTER INSERT ON favorites
  FOR EACH ROW
  EXECUTE FUNCTION on_favorite_insert();

-- 5. Property Verified: Notify property owner when property is verified
CREATE OR REPLACE FUNCTION on_property_verified()
RETURNS trigger AS $$
BEGIN
  IF OLD.verified = false AND NEW.verified = true THEN
    PERFORM create_notification_for_user(
      NEW.user_id,
      'property.verified',
      'Property verified',
      'Your listing "' || NEW.title || '" has been verified by an admin.',
      '/dashboard/properties'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_property_verified ON properties;
CREATE TRIGGER on_property_verified
  AFTER UPDATE ON properties
  FOR EACH ROW
  WHEN (OLD.verified IS DISTINCT FROM NEW.verified)
  EXECUTE FUNCTION on_property_verified();

-- 6. Document Status Change: Notify user when document is approved/rejected
CREATE OR REPLACE FUNCTION on_document_status_change()
RETURNS trigger AS $$
BEGIN
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  IF NEW.status = 'approved' THEN
    PERFORM create_notification_for_user(
      NEW.user_id,
      'document.approved',
      'Document approved',
      'Your document "' || NEW.name || '" has been verified.',
      '/dashboard/documents'
    );
  ELSIF NEW.status = 'rejected' THEN
    PERFORM create_notification_for_user(
      NEW.user_id,
      'document.rejected',
      'Document rejected',
      'Your document "' || NEW.name || '" was rejected: ' || COALESCE(NEW.rejection_reason, 'No reason provided.'),
      '/dashboard/documents'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_document_status_change ON documents;
CREATE TRIGGER on_document_status_change
  AFTER UPDATE ON documents
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION on_document_status_change();

-- 7. Profile Verification Status Change: Notify user
CREATE OR REPLACE FUNCTION on_profile_verification_change()
RETURNS trigger AS $$
BEGIN
  IF OLD.verification_status = NEW.verification_status THEN
    RETURN NEW;
  END IF;

  IF NEW.verification_status = 'verified' THEN
    PERFORM create_notification_for_user(
      NEW.id,
      'verification.approved',
      'Verification approved',
      'Your account has been verified. You now have a verified badge on your profile.',
      '/dashboard/verification'
    );
  ELSIF NEW.verification_status = 'rejected' THEN
    PERFORM create_notification_for_user(
      NEW.id,
      'verification.rejected',
      'Verification rejected',
      'Your verification was rejected: ' || COALESCE(NEW.verification_rejection_reason, 'No reason provided.'),
      '/dashboard/verification'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_verification_change ON profiles;
CREATE TRIGGER on_profile_verification_change
  AFTER UPDATE ON profiles
  FOR EACH ROW
  WHEN (OLD.verification_status IS DISTINCT FROM NEW.verification_status)
  EXECUTE FUNCTION on_profile_verification_change();
