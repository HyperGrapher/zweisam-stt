import { DropdownMenu as Primitive } from "radix-ui";
import type * as React from "react";
import { cn } from "#/lib/utils";

const DropdownMenu = Primitive.Root;
const DropdownMenuTrigger = Primitive.Trigger;

function DropdownMenuContent({
	className,
	sideOffset = 10,
	...props
}: React.ComponentProps<typeof Primitive.Content>) {
	return (
		<Primitive.Portal>
			<Primitive.Content
				data-slot="dropdown-menu-content"
				sideOffset={sideOffset}
				collisionPadding={12}
				className={cn(
					"menu-in z-50 max-h-(--radix-dropdown-menu-content-available-height) w-65 origin-(--radix-dropdown-menu-content-transform-origin) overflow-y-auto rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-[0_12px_32px_rgb(20_40_60/.2)]",
					className,
				)}
				{...props}
			/>
		</Primitive.Portal>
	);
}

const ITEM =
	"flex min-h-11.5 cursor-pointer items-center gap-3 rounded-[10px] px-3 font-[550] outline-hidden select-none focus:bg-muted [&_svg]:shrink-0";

function DropdownMenuItem({
	className,
	...props
}: React.ComponentProps<typeof Primitive.Item>) {
	return <Primitive.Item className={cn(ITEM, className)} {...props} />;
}

function DropdownMenuCheckboxItem({
	className,
	...props
}: React.ComponentProps<typeof Primitive.CheckboxItem>) {
	return <Primitive.CheckboxItem className={cn(ITEM, className)} {...props} />;
}

const DropdownMenuItemIndicator = Primitive.ItemIndicator;

function DropdownMenuSeparator() {
	return <Primitive.Separator className="my-1.5 border-t" />;
}

export {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuItemIndicator,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
};
