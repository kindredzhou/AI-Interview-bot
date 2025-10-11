"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, MessageSquare, BarChart3, Mic, Briefcase } from "lucide-react";

const navigation = [
  { name: "Home", href: "/", icon: Home },
  { name: "Interview", href: "/interview", icon: MessageSquare },
  { name: "Evaluation", href: "/evaluation", icon: BarChart3 },
  { name: "Tone Analysis", href: "/tone", icon: Mic },
  { name: "Career Advice", href: "/career", icon: Briefcase },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-muted/10">
      <div className="p-6">
        <h2 className="text-2xl font-bold tracking-tight">AI Interview Coach</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Practice. Improve. Succeed.
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 text-xs text-muted-foreground border-t">
        Powered by Claude 4.5, GPT-4o, Gemini 1.5 Pro & Mistral
      </div>
    </div>
  );
}
