import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "#/lib/utils";

// `aria-disabled` instead of `disabled` keeps the focus and the button readable.
const buttonVariants = cva(
	"inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-transparent text-center leading-[1.2] transition-[scale,background-color,box-shadow,opacity] duration-150 ease-out active:scale-[.97] aria-disabled:cursor-default aria-disabled:opacity-65 aria-disabled:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default:
					"bg-primary text-primary-foreground not-aria-disabled:hover:bg-[color-mix(in_srgb,var(--primary),var(--foreground)_12%)] not-aria-disabled:hover:shadow-[0_6px_18px_-8px_var(--primary)]",
				outline: "border-border bg-card not-aria-disabled:hover:bg-muted",
				ghost: "text-primary not-aria-disabled:hover:bg-primary-tint",
			},
			size: {
				default: "min-h-12 rounded-md px-4.5 font-[650]",
				sm: "min-h-11 rounded-md px-2.5 text-[15px] font-semibold whitespace-nowrap",
				icon: "size-11 rounded-sm",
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
}: React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
	const Comp = asChild ? Slot.Root : "button";
	return (
		<Comp
			data-slot="button"
			className={cn(buttonVariants({ variant, size }), className)}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
