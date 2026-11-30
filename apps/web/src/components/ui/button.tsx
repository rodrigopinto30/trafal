import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

/**
 * Botones tipo píldora, todos de la misma altura (44 px, objetivo táctil) y la misma letra. Dos estilos para todo el sitio:
 *   default → acción principal (degradé de violeta a azul profundos con texto blanco: contraste ≥ 5,5:1)
 *   outline → acción secundaria (borde fino, sin relleno)
 * y tres reservados: play (SOLO jugar, lima, el único que usa el tamaño xl), like (me gusta, coral) y destructive (borrar, coral).
 * ghost es solo para botones de ícono y link para texto que se lee como un enlace.
 */
const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold select-none",
    "transition-[box-shadow,transform,filter,background-color,border-color,color] duration-200",
    "outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "hover:-translate-y-px hover:brightness-110 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.1em]",
  ],
  {
    variants: {
      variant: {
        default: "bg-action text-white shadow-glow-action hover:shadow-glow-action-lg",
        outline: "border border-white/25 bg-transparent text-foreground hover:border-cyan/60 hover:bg-white/5",
        play: "bg-lime text-ink shadow-glow-lime hover:shadow-[0_0_28px_rgb(198_255_61/0.6)]",
        like: "bg-coral/15 text-[#ff8fa5] hover:shadow-glow-coral",
        destructive: "bg-coral text-ink hover:shadow-glow-coral",
        ghost: "text-foreground hover:bg-white/10",
        link: "h-auto min-h-0 rounded-md px-0 text-cyan underline-offset-4 hover:translate-y-0 hover:underline hover:brightness-125",
      },
      size: {
        default: "h-11 px-5 text-sm",
        xl: "h-14 px-7 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
