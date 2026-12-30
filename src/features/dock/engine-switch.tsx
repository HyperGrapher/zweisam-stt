import { useCopy } from "#/features/auth/viewer";
import type { EngineId } from "../../../convex/translators/types";

export const ENGINE_NAME = { gemma: "Gemma", deepl: "DeepL" } as const;

export function EngineSwitch({
	engine,
	usedUp,
	onChoose,
}: {
	engine: EngineId;
	usedUp?: EngineId;
	onChoose: (engine: EngineId) => void;
}) {
	const t = useCopy();
	return (
		<fieldset
			aria-label={t.engine}
			className="relative grid grid-cols-2 rounded-sm bg-muted p-[3px]"
		>
			<span
				aria-hidden="true"
				className="absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[9px] bg-card shadow-[0_1px_3px_rgb(0_0_0/.16)] transition-transform duration-250 ease-(--spring)"
				style={{ transform: engine === "deepl" ? "translateX(100%)" : "none" }}
			/>
			{(["gemma", "deepl"] as const).map((id) => (
				<button
					key={id}
					type="button"
					aria-pressed={engine === id}
					aria-disabled={usedUp === id}
					onClick={() => {
						if (engine !== id && usedUp !== id) onChoose(id);
					}}
					className="relative min-h-9.5 cursor-pointer rounded-[9px] px-[13px] text-[14.5px] font-semibold text-muted-foreground transition-colors duration-200 after:absolute after:-inset-y-1 after:inset-x-0 aria-disabled:cursor-default aria-disabled:opacity-65 aria-pressed:text-foreground"
				>
					{ENGINE_NAME[id]}
				</button>
			))}
		</fieldset>
	);
}
