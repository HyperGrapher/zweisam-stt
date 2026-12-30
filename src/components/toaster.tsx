import { Toaster as Sonner, toast } from "sonner";
import { CheckIcon } from "./icons";

export function Toaster() {
	return (
		<Sonner
			position="top-center"
			offset={76}
			mobileOffset={{ top: 76, left: 0, right: 0 }}
			toastOptions={{
				unstyled: true,
				classNames: {
					toast:
						"!inset-x-0 !mx-auto flex !w-fit max-w-[calc(100vw-32px)] items-center gap-2 rounded-sm bg-foreground px-4 py-2.5 text-[15px] font-semibold text-background shadow-lg",
					actionButton:
						"-my-2.5 -mr-2 min-h-11 cursor-pointer px-2 underline underline-offset-3",
				},
			}}
		/>
	);
}

export const say = (text: string) => toast(text, { duration: 4000 });

export const sayDone = (text: string) =>
	toast(text, { icon: <CheckIcon size={18} />, duration: 2000 });

export const sayWithUndo = (text: string, undo: string, onUndo: () => void) =>
	toast(text, { action: { label: undo, onClick: onUndo }, duration: 6000 });
