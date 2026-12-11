import type Notifd from "gi://AstalNotifd";
import { createState } from "gnim";
import type { Countdown } from "./countdown";

const RESULT_MS = 2200;

// notification spec uses this id for a click on toast itself
const DEFAULT_ACTION = "default";

export function createActions(
	n: Notifd.Notification,
	countdown: Countdown,
	dismiss: () => void,
) {
	const [result, setResult] = createState<string | null>(null);
	const hasDefault = n.actions.some(({ id }) => id === DEFAULT_ACTION);
	const buttons = n.actions.filter(({ id }) => id !== DEFAULT_ACTION);

	const clickBody = () => {
		if (hasDefault) {
			n.invoke(DEFAULT_ACTION);
		}

		dismiss();
	};

	// result line closes toast even when it had no countdown before
	const act = (action: Notifd.Action) => {
		n.invoke(action.id);
		setResult(action.label);
		countdown.restart(RESULT_MS);
	};

	return { buttons, result, clickBody, act };
}
