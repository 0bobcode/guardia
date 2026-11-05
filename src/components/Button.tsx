import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0";

const SIZE = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-3 text-sm",
};

const VARIANT: Record<ButtonVariant, string> = {
  // The warm "energy" accent — primary CTAs, like Rolli's orange button
  // against its cool navy/blue palette.
  primary: "bg-brand-orange text-white hover:opacity-90 hover:shadow-xl hover:shadow-brand-orange/25",
  // Guardia's own brand identity — secondary actions, "see it in action" links.
  secondary: "border border-brand-teal/40 text-brand-teal hover:bg-brand-teal/10 hover:border-brand-teal/60",
  ghost: "border border-white/20 text-white hover:bg-white/5 hover:border-white/35",
};

/** Shared className for the three CTA looks, for call sites that need a raw
 *  button/submit element (e.g. inside `useFormStatus`-driven SubmitButton)
 *  instead of this component's own Link/button rendering. */
export function buttonVariants(variant: ButtonVariant = "primary", size: "sm" | "md" = "md") {
  return `${BASE} ${SIZE[size]} ${VARIANT[variant]}`;
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  className?: string;
  children: React.ReactNode;
};

type LinkButtonProps = CommonProps & { href: string } & Omit<ComponentProps<typeof Link>, "href" | "className">;
type PlainButtonProps = CommonProps & { href?: never } & Omit<ComponentProps<"button">, "className">;

export function Button({ variant = "primary", size = "md", className = "", children, ...rest }: LinkButtonProps | PlainButtonProps) {
  const classes = `${buttonVariants(variant, size)} ${className}`;

  if (rest.href) {
    const { href, ...linkRest } = rest as LinkButtonProps;
    return (
      <Link href={href} className={classes} {...linkRest}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...(rest as Omit<PlainButtonProps, "href">)}>
      {children}
    </button>
  );
}
