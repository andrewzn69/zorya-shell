import type Notifd from "gi://AstalNotifd";

export const PROGRESS_DONE = 100;

// keeps meter between empty and full when an app's value goes past either
export function progressValue(n: Notifd.Notification): number | null {
	const value: unknown = n.get_hint("value")?.unpack();

	if (typeof value === "number") {
		return Math.min(PROGRESS_DONE, Math.max(0, value));
	}

	return null;
}
