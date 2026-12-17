import type Notifd from "gi://AstalNotifd";
import type { Countdown } from "@notifications/countdown/countdown";
import { type Accessor, createState, onCleanup } from "gnim";

const RESULT_MS = 2200;
const FLASH_MS = 420;

// notification spec uses this id for a click on toast itself
const DEFAULT_ACTION = "default";

export interface Clicked {
	id: Accessor<string | null>;
	flash: (id: string) => void;
}

export function createClicked(): Clicked {
	const [id, setId] = createState<string | null>(null);
	let timer: ReturnType<typeof setTimeout> | null = null;

	const clear = () => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};

	const flash = (action: string) => {
		clear();
		setId(action);
		timer = setTimeout(() => {
			timer = null;
			setId(null);
		}, FLASH_MS);
	};

	onCleanup(clear);

	return { id, flash };
}

export function createActions(
	n: Notifd.Notification,
	countdown: Countdown,
	dismiss: () => void,
	clicked: Clicked,
) {
	const [result, setResult] = createState<string | null>(null);
	const hasDefault = n.actions.some(({ id }) => id === DEFAULT_ACTION);
	const buttons = n.actions.filter(({ id }) => id !== DEFAULT_ACTION);

	const clickBody = () => {
		if (hasDefault) {
			n.invoke(DEFAULT_ACTION);
		}

		if (hasDefault && n.resident) {
			countdown.reset();

			return;
		}

		dismiss();
	};

	const act = (action: Notifd.Action) => {
		n.invoke(action.id);

		// resident toast keeps its buttons for the next click
		if (n.resident) {
			clicked.flash(action.id);
			countdown.reset();

			return;
		}

		// result line closes toast even when it had no countdown before
		setResult(action.label);
		countdown.restart(RESULT_MS, dismiss);
	};

	return { buttons, result, clickBody, act };
}
