import GLib from "gi://GLib";
import { type Accessor, createState, onCleanup } from "gnim";

// short enough for bar to shrink smoothly
const TICK_MS = 50;

function nowMs() {
	return GLib.get_monotonic_time() / GLib.TIME_SPAN_MILLISECOND;
}

export interface Countdown {
	// share of time left
	left: Accessor<number>;
	running: Accessor<boolean>;
	restart: (ms: number, onDone: () => void) => void;
	reset: () => void;
}

// waits for restart when there's no start time
export function createCountdown(
	startMs: number | null,
	paused: Accessor<boolean>,
	onTimeout: () => void,
): Countdown {
	const [left, setLeft] = createState(1);
	const [running, setRunning] = createState(false);
	let total = 0;
	let remaining = 0;
	let last = 0;
	let done = onTimeout;
	let timer: ReturnType<typeof setInterval> | null = null;

	const clear = () => {
		if (timer !== null) {
			clearInterval(timer);
			timer = null;
		}
	};

	const tick = () => {
		const now = nowMs();

		if (!paused.peek()) {
			remaining -= now - last;
		}

		last = now;
		setLeft(Math.max(0, remaining / total));

		if (remaining <= 0) {
			clear();
			setRunning(false);
			done();
		}
	};

	const restart = (ms: number, onDone: () => void) => {
		clear();
		done = onDone;
		total = ms;
		remaining = ms;
		last = nowMs();
		setLeft(1);
		setRunning(true);
		timer = setInterval(tick, TICK_MS);
	};

	const reset = () => {
		if (startMs !== null) {
			restart(startMs, onTimeout);
		}
	};

	reset();
	onCleanup(clear);

	return { left, running, restart, reset };
}
