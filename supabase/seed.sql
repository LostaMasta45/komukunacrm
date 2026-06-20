-- ============================================
-- KOMUKUNA CONNECT CRM - Seed Data
-- ============================================

-- Insert branches
INSERT INTO branches (id, name, code) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'Komukuna Studio Sumobito', 'SUM'),
  ('b1000000-0000-0000-0000-000000000002', 'Komukuna Studio Jombang', 'JBG');

-- Insert default tags (shared)
INSERT INTO tags (name, color, branch_id) VALUES
  ('Graduation', '#8B5CF6', 'b1000000-0000-0000-0000-000000000001'),
  ('Couple', '#EC4899', 'b1000000-0000-0000-0000-000000000001'),
  ('Family', '#10B981', 'b1000000-0000-0000-0000-000000000001'),
  ('Birthday', '#F59E0B', 'b1000000-0000-0000-0000-000000000001'),
  ('Member', '#3B82F6', 'b1000000-0000-0000-0000-000000000001'),
  ('VIP', '#EF4444', 'b1000000-0000-0000-0000-000000000001'),
  ('Repeat Customer', '#6366F1', 'b1000000-0000-0000-0000-000000000001'),
  ('Self Photo', '#14B8A6', 'b1000000-0000-0000-0000-000000000001'),
  ('Wedding', '#F472B6', 'b1000000-0000-0000-0000-000000000001'),
  ('Group', '#A855F7', 'b1000000-0000-0000-0000-000000000001'),
  ('Graduation', '#8B5CF6', 'b1000000-0000-0000-0000-000000000002'),
  ('Couple', '#EC4899', 'b1000000-0000-0000-0000-000000000002'),
  ('Family', '#10B981', 'b1000000-0000-0000-0000-000000000002'),
  ('Birthday', '#F59E0B', 'b1000000-0000-0000-0000-000000000002'),
  ('Member', '#3B82F6', 'b1000000-0000-0000-0000-000000000002'),
  ('VIP', '#EF4444', 'b1000000-0000-0000-0000-000000000002'),
  ('Repeat Customer', '#6366F1', 'b1000000-0000-0000-0000-000000000002'),
  ('Self Photo', '#14B8A6', 'b1000000-0000-0000-0000-000000000002'),
  ('Wedding', '#F472B6', 'b1000000-0000-0000-0000-000000000002'),
  ('Group', '#A855F7', 'b1000000-0000-0000-0000-000000000002');

-- Insert default templates
INSERT INTO templates (name, content, type, branch_id) VALUES
  (
    'Promo Self Photo Basic',
    '{Halo|Hai|Selamat siang} Kak {nama} 👋

{Ada promo spesial|Ada kabar baik|Info menarik} dari Komukuna Studio! 📸

{Kami lagi ada promo Self Photo|Promo Self Photo lagi berjalan|Yuk manfaatin promo Self Photo} dengan harga mulai dari {harga} aja! 🎉

{Cocok banget buat|Pas banget nih buat|Recommended banget buat} kamu yang {mau foto sendiri|pengen foto aesthetic|cari foto keren}.

{Yuk booking sekarang|Langsung booking yuk|Segera booking ya} sebelum {deadline}! 💕

{Hubungi kami|Chat kami|DM kami} untuk info lebih lanjut ya! ✨',
    'promo_self_photo',
    'b1000000-0000-0000-0000-000000000001'
  ),
  (
    'Promo Graduation Basic',
    '{Halo|Hai|Selamat siang} Kak {nama} 🎓

{Selamat ya|Congratulations|Felicitations} atas {kelulusan|wisuda}nya! 🎉

Komukuna Studio {punya promo spesial|ada penawaran menarik|lagi ada promo} untuk {foto wisuda|graduation photo|foto kelulusan}! 📸

Mulai dari {harga} aja, kamu bisa {dapetin foto kece|punya kenangan indah|abadikan momen spesial} ini! 💜

{Yuk booking|Langsung booking|Segera booking} sebelum {deadline}! 

{Info selengkapnya|Untuk info lebih lanjut|Detail promo} bisa langsung {chat kami|hubungi kami} ya! ✨',
    'promo_graduation',
    'b1000000-0000-0000-0000-000000000001'
  ),
  (
    'Promo Family Basic',
    '{Halo|Hai|Selamat siang} Kak {nama} 👨‍👩‍👧‍👦

{Ada promo spesial|Promo menarik nih|Kabar baik} dari Komukuna Studio! 📸

{Yuk abadikan momen|Yuk foto bareng|Ayo abadikan kebersamaan} keluarga dengan {promo family photo|promo foto keluarga} kami! 💕

Harga {spesial|promo|khusus} mulai dari {harga} untuk {seluruh keluarga|foto sekeluarga}! 🎉

{Booking sekarang|Segera booking|Langsung booking} sebelum {deadline} ya!

{Hubungi kami|Chat kami} untuk {jadwal|reservasi|booking}! ✨',
    'promo_family',
    'b1000000-0000-0000-0000-000000000001'
  );
