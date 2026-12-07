import { type Accessor, createState, onCleanup } from "gnim";

export function createPoll<Value>(
	init: Value,
	intervalMs: number,
	poll: () => Value,
): Accessor<Value> {
	const [value, setValue] = createState(init);
	const timer = setInterval(() => setValue(() => poll()), intervalMs);
	onCleanup(() => clearInterval(timer));
	return value;
}
