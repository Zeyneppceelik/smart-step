import {
  Apple, Banana, Beef, BookOpen, BriefcaseBusiness, BusFront, CarFront, Carrot, CupSoda,
  CreditCard, Croissant, Droplets, Dumbbell, Egg, Fish, Footprints, Gamepad2, Glasses, Headphones,
  IdCard, Key, Laptop, Leaf, ListChecks, Milk, Moon, Package, PawPrint, PenLine, Pill, PlugZap,
  Repeat, Shirt, ShowerHead, ShoppingBasket, Smartphone, SprayCan, Sun, Umbrella, Utensils, Wallet,
  Watch, type LucideIcon,
} from 'lucide-react-native';

import type { Tone } from './theme';

export type Section = 'today' | 'tasks' | 'items' | 'routines' | 'products';

export const sections: Record<Section, { title: string; tone: Tone; icon: LucideIcon }> = {
  today: { title: 'Bugün', tone: 'violet', icon: Sun },
  tasks: { title: 'Görevler', tone: 'blue', icon: ListChecks },
  items: { title: 'Eşyalar', tone: 'turquoise', icon: Key },
  routines: { title: 'Rutinler', tone: 'mint', icon: Repeat },
  products: { title: 'Ürünler', tone: 'orange', icon: ShoppingBasket },
};

type Rule = [words: string[], icon: LucideIcon];

// Kelime başları aranır: "anahtar" kuralı "Anahtarlarım" ile de eşleşir.
const ITEM_RULES: Rule[] = [
  [['anahtar'], Key],
  [['cüzdan', 'para'], Wallet],
  [['telefon'], Smartphone],
  [['şarj', 'powerbank', 'kablo'], PlugZap],
  [['şemsiye'], Umbrella],
  [['gözlük', 'lens'], Glasses],
  [['kulaklık'], Headphones],
  [['laptop', 'bilgisayar', 'tablet'], Laptop],
  [['kimlik', 'ehliyet', 'pasaport'], IdCard],
  [['kart', 'akbil'], CreditCard],
  [['su', 'matara', 'termos'], CupSoda],
  [['ilaç', 'vitamin'], Pill],
  [['kitap', 'defter'], BookOpen],
  [['kalem'], PenLine],
  [['saat'], Watch],
  [['çanta', 'dosya'], BriefcaseBusiness],
  [['mont', 'ceket', 'hırka', 'atkı'], Shirt],
  [['yemek', 'sefertası'], Utensils],
];

const ROUTINE_RULES: Rule[] = [
  [['ilaç', 'vitamin', 'hap'], Pill],
  [['su'], Droplets],
  [['spor', 'egzersiz', 'antrenman', 'yoga'], Dumbbell],
  [['yürü', 'koş'], Footprints],
  [['kitap', 'oku', 'ders', 'çalış'], BookOpen],
  [['uyu', 'uyku', 'yat'], Moon],
  [['duş', 'banyo'], ShowerHead],
  [['temiz', 'süpür'], SprayCan],
  [['kedi', 'köpek', 'mama'], PawPrint],
  [['çiçek', 'bitki'], Leaf],
  [['yemek', 'kahvaltı'], Utensils],
  [['oyun'], Gamepad2],
  [['araba'], CarFront],
  [['otobüs', 'servis'], BusFront],
  [['günlük', 'yaz'], PenLine],
];

const PRODUCT_RULES: Rule[] = [
  [['süt', 'yoğurt', 'ayran', 'kefir', 'krema', 'peynir', 'tereyağ'], Milk],
  [['yumurta'], Egg],
  [['et', 'kıyma', 'tavuk', 'sucuk', 'salam', 'sosis'], Beef],
  [['balık', 'ton'], Fish],
  [['ekmek', 'simit', 'poğaça', 'kek'], Croissant],
  [['muz'], Banana],
  [['elma', 'armut', 'meyve', 'çilek', 'portakal', 'mandalina'], Apple],
  [['havuç', 'domates', 'salatalık', 'biber', 'patates', 'sebze'], Carrot],
  [['marul', 'maydanoz', 'ıspanak', 'roka'], Leaf],
  [['suyu', 'kola', 'su', 'meyve suyu'], CupSoda],
  [['ilaç', 'vitamin', 'şurup'], Pill],
];

// Cihaz dilinden bağımsız Türkçe küçük harf
const lower = (text: string) => text.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();

function match(title: string, rules: Rule[], fallback: LucideIcon): LucideIcon {
  const words = lower(title).split(/[^\p{L}\d]+/u);
  // Kısa kelimeler (su, et) yalnızca tam eşleşir; yoksa "etek" et sayılırdı.
  const hit = rules.find(([keys]) =>
    keys.some((key) => words.some((w) => (key.length < 4 ? w === key : w.startsWith(key)))),
  );
  return hit?.[1] ?? fallback;
}

export const itemIcon = (title: string) => match(title, ITEM_RULES, Package);
export const routineIcon = (title: string) => match(title, ROUTINE_RULES, Repeat);
export const productIcon = (title: string) => match(title, PRODUCT_RULES, ShoppingBasket);
