// Runs in <head> as plain text, before the first paint. So no imports here.
// Light or dark is the choice made on this device, or else the phone's setting.
(() => {
	const key = "zweisam:theme";
	const phone = matchMedia("(prefers-color-scheme: dark)");
	const show = () => {
		let choice = null;
		try {
			choice = localStorage.getItem(key);
		} catch {
			// Storage is closed. The phone decides.
		}
		const chosen = choice === "light" || choice === "dark";
		const theme = chosen ? choice : phone.matches ? "dark" : "light";
		document.documentElement.dataset.theme = theme;
		// The bar around the page.
		let bar = document.getElementById("theme-color");
		if (!bar) {
			bar = document.createElement("meta");
			bar.id = "theme-color";
			bar.name = "theme-color";
			document.head.prepend(bar);
		}
		bar.content = theme === "dark" ? "#171c29" : "#ffffff";
	};
	phone.addEventListener("change", show);
	addEventListener("storage", show); // chosen in another tab
	addEventListener(key, show); // chosen in this one
	show();
})();
