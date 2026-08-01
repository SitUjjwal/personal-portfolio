import Link from "next/link";
import type { ComponentProps } from "react";
import type { VariantProps } from "class-variance-authority";

import { Button, buttonVariants } from "@/components/ui/button";

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string;
    children: React.ReactNode;
  };

export function ButtonLink({
  className,
  variant = "default",
  size = "default",
  children,
  href,
  ...linkProps
}: ButtonLinkProps) {
  return (
    <Button
      nativeButton={false}
      render={<Link href={href} {...linkProps} />}
      variant={variant}
      size={size}
      className={className}
    >
      {children}
    </Button>
  );
}
