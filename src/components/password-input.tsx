import { type ComponentProps, useState } from "react";
import { cn } from "#/lib/utils";
import { EyeIcon } from "./icons";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

/** A password field with an eye that shows and hides what was typed. */
export function PasswordInput({
	showLabel,
	hideLabel,
	className,
	...props
}: Omit<ComponentProps<"input">, "type"> & {
	showLabel: string;
	hideLabel: string;
}) {
	const [shown, setShown] = useState(false);
	const label = shown ? hideLabel : showLabel;
	return (
		<div className="relative">
			<Input
				type={shown ? "text" : "password"}
				autoCapitalize="none"
				autoCorrect="off"
				spellCheck={false}
				className={cn("pr-13 [&::-ms-reveal]:hidden", className)}
				{...props}
			/>
			<Button
				variant="ghost"
				size="icon"
				type="button"
				aria-label={label}
				title={label}
				aria-controls={props.id}
				className="absolute top-1 right-1 text-muted-foreground"
				// Keeps the cursor in the field, so the phone's keyboard stays open.
				onPointerDown={(event) => event.preventDefault()}
				onMouseDown={(event) => event.preventDefault()}
				onClick={() => setShown(!shown)}
			>
				<EyeIcon crossed={shown} />
			</Button>
		</div>
	);
}
