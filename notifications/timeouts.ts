import Notifd from "gi://AstalNotifd";
import { parseDuration } from "@lib/units";
import type { NotifTimeouts } from "./config";

const PROGRESS_DONE = 100;

type ToastType = keyof NotifTimeouts;

function progressValue(n: Notifd.Notification): number | null {
	const value: unknown = n.get_hint("value")?.unpack();

	if (typeof value === "number") {
		return value;
	}

	return null;
}

function toastTypes(n: Notifd.Notification): ToastType[] {
	const ids = n.actions.map(({ id }) => id);
	const types: ToastType[] = [];

	if (n.image) {
		types.push("image");
	}

	if (ids.some((id) => id !== "default" && id !== "inline-reply")) {
		types.push("actions");
	}

	if (ids.includes("inline-reply")) {
		types.push("reply");
	}

	if (progressValue(n) !== null) {
		types.push("progress");
	}

	if (types.length === 0) {
		types.push("plain");
	}

	return types;
}

// null means toast stays until it's closed
export function toastTimeout(
	n: Notifd.Notification,
	timeouts: NotifTimeouts,
): number | null {
	if (n.urgency === Notifd.Urgency.CRITICAL) {
		return null;
	}

	if (n.expireTimeout > 0) {
		return n.expireTimeout;
	}

	if (n.expireTimeout === 0) {
		return null;
	}

	const value = progressValue(n);

	if (value !== null && value < PROGRESS_DONE) {
		return null;
	}

	const durations = toastTypes(n).map((type) => parseDuration(timeouts[type]));

	return Math.max(...durations);
}
