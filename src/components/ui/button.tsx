"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// The Button — it's like a friendly handshake but for your fingers 🤝
// Technical: CVA-managed variant system with Table Mountain brand palette,
// load-shedding-aware disabled states, and full accessibility attributes.
const buttonVariants = cva(
  // Base — every button starts here, like every Cape Town journey starts at the mountain
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg",
    "text-sm font-body font-semibold tracking-wide",
    "transition-all duration-200 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-40",
    "active:scale-[0.98]",
  ],
  {
    variants: {
      variant: {
        // Primary — Table Mountain blue, the soul of the city
        default:
          "bg-cc-blue text-white shadow-cc hover:bg-cc-blue/90 hover:shadow-lg hover:-translate-y-0.5",
        // CTA — Khayelitsha orange, warm as the Cape sun
        cta:
          "gradient-orange text-white shadow-md hover:shadow-lg hover:-translate-y-0.5",
        // Outline — refined, like a Camps Bay sundowner
        outline:
          "border-2 border-cc-blue text-cc-blue bg-transparent hover:bg-cc-blue hover:text-white",
        // Ghost — barely there, like morning Sea Point mist
        ghost:
          "text-cc-blue hover:bg-cc-blue/8 hover:text-cc-blue",
        // Danger — when things go wrong (load-shedding vibes)
        destructive:
          "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        // WhatsApp — because 74% of township trade runs on it
        whatsapp:
          "bg-[#25D366] text-white hover:bg-[#1ebe5d] shadow-sm",
        // Subtle — Cape sand tones for secondary actions
        secondary:
          "bg-cc-sand text-cc-blue border border-cc-blue/20 hover:bg-cc-sand/80",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm:      "h-8  px-3 py-1.5 text-xs",
        lg:      "h-12 px-8 py-3 text-base",
        xl:      "h-14 px-10 py-4 text-lg",
        icon:    "h-10 w-10 p-0",
        "icon-sm": "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            <span>{children}</span>
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
