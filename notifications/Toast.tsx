import Notifd from "gi://AstalNotifd";
import Gtk from "gi://Gtk?version=4.0";
import {
	type Clicked,
	createActions,
	createClicked,
} from "@notifications/actions/actions";
import { ToastActions, ToastResult } from "@notifications/actions/ToastActions";
import { ToastContent } from "@notifications/content/ToastContent";
import { CountdownBar } from "@notifications/countdown/CountdownBar";
import { createCountdown } from "@notifications/countdown/countdown";
import { toastTimeout } from "@notifications/countdown/timeouts";
import { ToastHeader } from "@notifications/header/ToastHeader";
import { ProgressMeter } from "@notifications/progress/ProgressMeter";
import { progressValue } from "@notifications/progress/progress";
import { type Accessor, computed, createState, With } from "gnim";
import type { NotifActions, NotifConfig, Update } from "./config";

const { VERTICAL } = Gtk.Orientation;

interface Shown {
	n: Notifd.Notification;
	swept: Notifd.Notification | null;
}

function urgency(n: Notifd.Notification) {
	const { LOW, CRITICAL } = Notifd.Urgency;

	if (n.urgency === LOW) {
		return "low";
	}

	if (n.urgency === CRITICAL) {
		return "critical";
	}

	return "normal";
}

function actionAlign(n: Notifd.Notification, actions: NotifActions) {
	if (n.resident) {
		return actions.alignResident;
	}

	return actions.align;
}

function sweptNotification(
	update: Update,
	previous: Notifd.Notification | undefined,
	next: Notifd.Notification,
) {
	if (update === "none" || previous === undefined || !next.resident) {
		return null;
	}

	if (previous.summary === next.summary && previous.body === next.body) {
		return null;
	}

	return previous;
}

function ToastCard({
	n,
	swept,
	dismiss,
	expire,
	config,
	hovered,
	clicked,
}: {
	n: Notifd.Notification;
	swept: Notifd.Notification | null;
	dismiss: () => void;
	expire: () => void;
	config: NotifConfig;
	hovered: Accessor<boolean>;
	clicked: Clicked;
}) {
	const countdown = createCountdown(
		toastTimeout(n, config.timeouts),
		hovered,
		expire,
	);
	const paused = computed(() => hovered() && countdown.running());
	const progress = progressValue(n);
	const { buttons, result, clickBody, act } = createActions(
		n,
		countdown,
		dismiss,
		clicked,
	);

	return (
		<Gtk.Overlay
			class={`toast ${urgency(n)}`}
			overflow={Gtk.Overflow.HIDDEN}
			widthRequest={config.width}
		>
			<Gtk.Box class="toast-main" orientation={VERTICAL}>
				<ToastHeader
					dismiss={dismiss}
					gap={config.spacing.gap}
					icon={config.icon}
					n={n}
					paused={paused}
				/>
				<Gtk.Button class="toast-click" onClicked={clickBody}>
					<ToastContent config={config} n={n} swept={swept} />
				</Gtk.Button>
				{progress !== null && <ProgressMeter value={progress} />}
				{buttons.length > 0 && (
					<ToastActions
						actions={buttons}
						align={actionAlign(n, config.actions)}
						clicked={clicked.id}
						gap={config.spacing.gap}
						onAction={act}
						visible={result.as((text) => text === null)}
					/>
				)}
				<ToastResult gap={config.spacing.gap} text={result} />
			</Gtk.Box>
			<CountdownBar countdown={countdown} />
		</Gtk.Overlay>
	);
}

// hover and click state outlive card, which is rebuilt on each replace
export function Toast({
	n,
	dismiss,
	expire,
	config,
}: {
	n: Accessor<Notifd.Notification>;
	dismiss: () => void;
	expire: () => void;
	config: NotifConfig;
}) {
	const [hovered, setHovered] = createState(false);
	const clicked = createClicked();
	const shown = computed<Shown>((previous) => {
		const current = n();
		const swept = sweptNotification(config.motion.update, previous?.n, current);

		return { n: current, swept };
	});

	return (
		<Gtk.Box>
			<Gtk.EventControllerMotion
				onNotifyContainsPointer={(self) => setHovered(self.containsPointer)}
			/>
			<With value={shown}>
				{(current: Shown) => (
					<ToastCard
						clicked={clicked}
						config={config}
						dismiss={dismiss}
						expire={expire}
						hovered={hovered}
						n={current.n}
						swept={current.swept}
					/>
				)}
			</With>
		</Gtk.Box>
	);
}
