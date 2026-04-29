import {
  Bus,
  GraduationCap,
  Package,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { CategoryId } from "../types/expense";

export type Category = {
  id: CategoryId;
  label: string;
  color: string;
  Icon: LucideIcon;
};

export const categories: Category[] = [
  { id: "food", label: "Food", color: "#34d399", Icon: Utensils },
  { id: "travel", label: "Travel", color: "#38bdf8", Icon: Bus },
  { id: "shopping", label: "Shopping", color: "#fb7185", Icon: ShoppingBag },
  { id: "college", label: "College", color: "#a78bfa", Icon: GraduationCap },
  { id: "misc", label: "Misc", color: "#94a3b8", Icon: Package },
];

export const categoryById = Object.fromEntries(
  categories.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;
