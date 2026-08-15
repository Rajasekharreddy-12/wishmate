-- Function to seed default message templates
CREATE OR REPLACE FUNCTION seed_default_templates(p_user_id uuid)
RETURNS void AS $$
BEGIN
    INSERT INTO message_templates (user_id, name, content, is_default)
    VALUES
        (p_user_id, 'Classic Birthday Wish', 'Happy Birthday, {{name}}! 🎂 Wishing you a wonderful day filled with joy and happiness!', true),
        (p_user_id, 'Warm Wishes', 'Hey {{name}}! 🎉 It''s your special day! Hope it''s as amazing as you are. Happy Birthday!', true),
        (p_user_id, 'Professional', 'Dear {{name}}, wishing you a very Happy Birthday! May the year ahead bring you great success and happiness.', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Modify handle_new_user to also call seed_default_templates
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert profile
    INSERT INTO public.profiles (id, display_name)
    VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
    
    -- Seed default templates
    PERFORM seed_default_templates(NEW.id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
