import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "#/lib/utils";

const alertVariants = cva("rounded-md px-3.5 py-3 text-[15px]", {
	variants: {
		variant: {
			default: "bg-muted",
			destructive: "bg-destructive-tint text-destructive",
			warning: "bg-warn-tint text-warn-ink",
		},
	},
	defaultVariants: { variant: "default" },
});

function Alert({
	className,
	variant,
	...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
	return (
		<div
			data-slot="alert"
			className={cn(alertVariants({ variant }), className)}
			{...props}
		/>
	);
}

export { Alert };
