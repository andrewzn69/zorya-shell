import GLib from "gi://GLib";
import { type Accessor, createState, onCleanup } from "gnim";

// short enough for bar to shrink smoothly
const TICK_MS = 50;

function nowMs() {
	return GLib.get_monotonic_time() / GLib.TIME_SPAN_MILLISECOND;
}

// returns share of time left
export function createCountdown(
	totalMs: number,
	paused: Accessor<boolean>,
	onDone: () => void,
): Accessor<number> {
	const [left, setLeft] = createState(1);
	let remaining = totalMs;
	let last = nowMs();

	const timer = setInterval(() => {
		const now = nowMs();

		if (!paused.peek()) {
			remaining -= now - last;
		}

		last = now;
		setLeft(Math.max(0, remaining / totalMs));

		if (remaining <= 0) {
			clearInterval(timer);
			onDone();
		}
	}, TICK_MS);

	onCleanup(() => clearInterval(timer));

	return left;
}
