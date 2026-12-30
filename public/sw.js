// Only for notifications. It keeps no pages, so nothing here can get old.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
	event.waitUntil(self.clients.claim()),
);

self.addEventListener("push", (event) => {
	let data = {};
	try {
		data = event.data.json();
	} catch {
		// iPhones take the permission away if nothing is shown.
	}
	event.waitUntil(
		Promise.all([
			self.registration.showNotification(data.title ?? "Zweisam", {
				lang: data.lang,
				tag: "message", // one for all, not a pile
				renotify: true,
				icon: "/icon-192.png",
				badge: "/badge-96.png",
			}),
			self.navigator.setAppBadge?.(data.unread).catch(() => {}),
		]),
	);
});

self.addEventListener("notificationclick", (event) => {
	event.notification.close();
	event.waitUntil(open());
});

async function open() {
	const [app] = await self.clients.matchAll({
		type: "window",
		includeUncontrolled: true,
	});
	if (!app) return self.clients.openWindow("/");
	app.postMessage("open-conversation");
	return app.focus();
}
