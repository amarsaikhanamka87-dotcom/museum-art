import { Bookmark, Gavel, Landmark, Users, type LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/exhibition', label: 'Үзэсгэлэн', shortLabel: 'Үзэсгэлэн', icon: Landmark },
  { href: '/auction', label: 'Дуудлага худалдаа', shortLabel: 'Худалдаа', icon: Gavel },
  { href: '/artists', label: 'Уран бүтээлчид', shortLabel: 'Зураачид', icon: Users },
  { href: '/me', label: 'Миний цуглуулга', shortLabel: 'Миний', icon: Bookmark },
];
