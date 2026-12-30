import type * as React from "react";
import { cn } from "#/lib/utils";

function Input({ className, ...props }: React.ComponentProps<"input">) {
	return (
		<input
			data-slot="input"
			className={cn(
				"block min-h-13 w-full min-w-0 rounded-lg border border-input bg-background px-3.5 py-3 text-[16.5px] leading-[1.4] font-normal transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-muted-foreground",
				"focus-visible:border-primary focus-visible:shadow-[0_0_0_3px_var(--primary-tint)] focus-visible:outline-none",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
