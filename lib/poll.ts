import { type Accessor, createState, onCleanup } from "gnim";

export function createPoll(
	init: string,
	intervalMs: number,
	poll: () => string,
): Accessor<string> {
	const [value, setValue] = createState(init);
	const timer = setInterval(() => setValue(poll()), intervalMs);
	onCleanup(() => clearInterval(timer));
	return value;
}
