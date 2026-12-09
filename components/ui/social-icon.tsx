import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type SocialIconItem = {
  label: string;
  href: string;
  icon: ReactNode;
};

type SocialIconButtonProps = ComponentPropsWithoutRef<typeof Button> & {
  label: string;
  href: string;
  icon: ReactNode;
  iconClassName?: string;
};

export function SocialIconButton({
  label,
  href,
  icon,
  className,
  iconClassName,
  variant = "outline",
  size = "icon",
  ...props
}: SocialIconButtonProps) {
  return (
    <Button
      asChild
      variant={variant}
      size={size}
      className={cn(
        "rounded-full border-[rgba(28,28,26,0.16)] bg-[rgba(255,255,255,0.72)] text-[#1c1c1a] shadow-[0_6px_18px_rgba(28,28,26,0.05)] backdrop-blur-[2px]",
        "transition-all duration-300 hover:-translate-y-0.5 hover:scale-110 hover:border-[#b86b3e] hover:bg-[#f8efe9] hover:text-[#b86b3e]",
        "focus-visible:ring-[#b86b3e]/30",
        className
      )}
      {...props}
    >
      <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
        <span className={cn("flex h-4 w-4 items-center justify-center [&>svg]:h-4 [&>svg]:w-4", iconClassName)}>
          {icon}
        </span>
      </a>
    </Button>
  );
}

interface SocialIconRowProps {
  items: SocialIconItem[];
  className?: string;
  buttonClassName?: string;
}

export function SocialIconRow({ items, className, buttonClassName }: SocialIconRowProps) {
  return (
    <div className={cn("flex items-center gap-3 flex-wrap", className)}>
      {items.map((item) => (
        <SocialIconButton
          key={item.label}
          label={item.label}
          href={item.href}
          icon={item.icon}
          className={buttonClassName}
        />
      ))}
    </div>
  );
}

const demoItems: SocialIconItem[] = [
  {
    label: "Google",
    href: "https://google.com",
    icon: (
      <img
        src="https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?auto=format&fit=crop&w=64&h=64&q=80"
        alt="Google"
        className="h-4 w-4 rounded-sm object-cover"
      />
    ),
  },
  {
    label: "GitHub",
    href: "https://github.com",
    icon: (
      <img
        src="https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=64&h=64&q=80"
        alt="GitHub"
        className="h-4 w-4 rounded-sm object-cover"
      />
    ),
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    icon: (
      <img
        src="https://images.unsplash.com/photo-1611944212129-29977ae1398c?auto=format&fit=crop&w=64&h=64&q=80"
        alt="LinkedIn"
        className="h-4 w-4 rounded-sm object-cover"
      />
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: (
      <img
        src="https://images.unsplash.com/photo-1611162618071-b39a2ec055fb?auto=format&fit=crop&w=64&h=64&q=80"
        alt="Facebook"
        className="h-4 w-4 rounded-sm object-cover"
      />
    ),
  },
];

const ButtonSocialIconDemo = () => {
  return <SocialIconRow items={demoItems} className="justify-center gap-4" />;
};

export default ButtonSocialIconDemo;
