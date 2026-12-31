import { say } from "#/components/toaster";
import { useCopy } from "#/features/auth/viewer";
import { chooseTheme, THEMES, type Theme, useTheme } from "./theme";

export function ThemeSwitch() {
	const t = useCopy();
	const theme = useTheme();
	const names = { auto: t.themeAuto, light: t.themeLight, dark: t.themeDark };

	function choose(next: Theme) {
		try {
			chooseTheme(next);
		} catch {
			say(t.notSaved); // the storage is full or closed
		}
	}

	return (
		<fieldset
			aria-label={t.theme}
			className="relative grid w-full grid-cols-3 rounded-sm bg-muted p-[3px]"
		>
			<span
				aria-hidden="true"
				className="absolute inset-y-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-[9px] bg-card shadow-[0_1px_3px_rgb(0_0_0/.16)] transition-transform duration-250 ease-(--spring)"
				style={{ transform: `translateX(${THEMES.indexOf(theme) * 100}%)` }}
			/>
			{THEMES.map((id) => (
				<button
					key={id}
					type="button"
					aria-pressed={theme === id}
					onClick={() => choose(id)}
					className="relative min-h-11 cursor-pointer rounded-[9px] px-2 text-[14.5px] font-semibold text-muted-foreground transition-colors duration-200 aria-pressed:text-foreground"
				>
					{names[id]}
				</button>
			))}
		</fieldset>
	);
}
