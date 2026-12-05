import { useState } from "react"
import { Camera, Home, Sparkles, User, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"

const defaultNavigationItems = [
  { title: "Home", href: "#slide-1", icon: Home },
  { title: "Presence", href: "#slide-2", icon: MapPin },
  { title: "Services", href: "#slide-3", icon: Sparkles },
  { title: "Works", href: "#slide-4", icon: Camera },
  { title: "Founder", href: "#slide-5", icon: User },
]

export default function NavigationMenuWithActiveItem({ items = defaultNavigationItems }) {
  const [activeHref, setActiveHref] = useState("#slide-1")

  return (
    <NavigationMenu>
      <NavigationMenuList className="space-x-2 md:space-x-5">
        {items.map((item) => {
          const isActive = activeHref === item.href
          return (
            <NavigationMenuItem key={item.title}>
              <NavigationMenuLink
                active={isActive}
                asChild
                className={cn(
                  "group relative inline-flex h-9 w-max items-center justify-center px-2 py-2 font-medium text-xs md:text-sm transition-colors cursor-pointer",
                  "before:absolute before:inset-x-0 before:bottom-0 before:h-[2px] before:scale-x-0 before:bg-[#E5B869] before:transition-transform",
                  "hover:text-white hover:before:scale-x-100",
                  "focus:text-white focus:outline-hidden focus:before:scale-x-100",
                  "disabled:pointer-events-none disabled:opacity-50",
                  isActive ? "text-[#E5B869] before:scale-x-100" : "text-white/70",
                  "hover:bg-transparent focus:bg-transparent active:bg-transparent text-decoration-none"
                )}
              >
                <a
                  className="flex items-center gap-1.5 text-decoration-none text-current"
                  href={item.href}
                  onClick={() => setActiveHref(item.href)}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.title}</span>
                </a>
              </NavigationMenuLink>
            </NavigationMenuItem>
          )
        })}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
