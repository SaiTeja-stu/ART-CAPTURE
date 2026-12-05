import type { ComponentType } from "react";
import { BookOpen, Home, Rss } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";

export interface NavItem05 {
  id?: string;
  title: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  isActive?: boolean;
}

const defaultItems: NavItem05[] = [
  { title: "Home", href: "#slide-1", icon: Home, isActive: true },
  { title: "Blog", href: "#blog", icon: Rss },
  { title: "Docs", href: "#docs", icon: BookOpen },
];

interface NavigationMenuWithActiveItemProps {
  items?: NavItem05[];
  activeId?: string;
  onSelect?: (href: string) => void;
  isDark?: boolean;
}

export default function NavigationMenuWithActiveItem({
  items = defaultItems,
  activeId,
  onSelect,
  isDark = false,
}: NavigationMenuWithActiveItemProps) {
  return (
    <NavigationMenu>
      <NavigationMenuList className="space-x-5 lg:space-x-7">
        {items.map((item) => {
          const active = activeId ? item.id === activeId : Boolean(item.isActive);
          return (
            <NavigationMenuItem key={item.title}>
              <NavigationMenuLink
                active={active}
                asChild
                className={cn(
                  "group relative inline-flex h-9 w-max items-center justify-center px-0.5 py-2 font-medium text-xs lg:text-sm transition-colors",
                  "before:absolute before:inset-x-0 before:bottom-0 before:h-[2px] before:scale-x-0 before:transition-transform before:duration-300",
                  isDark
                    ? "text-zinc-400 hover:text-white before:bg-blue-400 data-[active]:text-white"
                    : "text-slate-600 hover:text-slate-950 before:bg-slate-900 data-[active]:text-slate-950",
                  "hover:before:scale-x-100 focus:outline-none focus:before:scale-x-100",
                  "data-[active]:bg-transparent data-[active]:before:scale-x-100 data-[state=open]:before:scale-x-100",
                  "hover:bg-transparent focus:bg-transparent active:bg-transparent"
                )}
              >
                <a
                  href={item.href}
                  onClick={(e) => {
                    if (onSelect) {
                      e.preventDefault();
                      onSelect(item.href);
                    }
                  }}
                  className="flex flex-row items-center gap-2 no-underline"
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.title}</span>
                </a>
              </NavigationMenuLink>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
