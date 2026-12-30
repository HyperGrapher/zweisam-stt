import { Switch as Primitive } from "radix-ui";
import type * as React from "react";
import { cn } from "#/lib/utils";

function Switch({
	className,
	...props
}: React.ComponentProps<typeof Primitive.Root>) {
	return (
		<Primitive.Root
			data-slot="switch"
			className={cn(
				"relative h-7 w-12 flex-none cursor-pointer rounded-full bg-border transition-colors duration-200 after:absolute after:-inset-2 aria-disabled:cursor-default data-[state=checked]:bg-primary",
				className,
			)}
			{...props}
		>
			<Primitive.Thumb className="block size-5.5 translate-x-[3px] rounded-full bg-card transition-transform duration-200 ease-(--spring) data-[state=checked]:translate-x-[23px] data-[state=checked]:bg-primary-foreground" />
		</Primitive.Root>
	);
}

export { Switch };
