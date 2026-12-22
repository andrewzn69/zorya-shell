import { type Accessor, createState, effect, onCleanup, untrack } from "gnim";

// cleanups that start registers run once active turns false
function whileActive(active: Accessor<boolean>, start: () => void): void {
	effect(() => {
		if (active()) {
			start();
		}
	});
}

export function createPoll<Value>(
	init: Value,
	intervalMs: number,
	poll: () => Value,
	active?: Accessor<boolean>,
): Accessor<Value> {
	const [value, setValue] = createState(init);

	const update = () => {
		const next = poll();
		// setter would run a function value as a producer
		setValue(() => next);
	};

	const startTimer = () => {
		const timer = setInterval(update, intervalMs);

		onCleanup(() => clearInterval(timer));
	};

	if (active) {
		whileActive(active, () => {
			// stale value would otherwise show for a whole interval
			untrack(update);
			startTimer();
		});
	} else {
		startTimer();
	}

	return value;
}
