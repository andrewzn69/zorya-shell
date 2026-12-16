import Notifd from "gi://AstalNotifd";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import Pango from "gi://Pango";
import { createPoll } from "@lib/poll";
import { type Accessor, computed, createState, With } from "gnim";
import { AppIcon } from "./AppIcon";
import { type Clicked, createActions, createClicked } from "./actions";
import type { NotifConfig } from "./config";
import { type Countdown, createCountdown } from "./countdown";
import { ProgressMeter } from "./ProgressMeter";
import { progressValue } from "./progress";
import { ToastActions, ToastResult } from "./ToastActions";
import { ToastContent } from "./ToastContent";
import { toastTimeout } from "./timeouts";

const { VERTICAL } = Gtk.Orientation;
const { END } = Pango.EllipsizeMode;

const MINUTE_MS = GLib.TIME_SPAN_MINUTE / GLib.TIME_SPAN_MILLISECOND;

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

function timeAgo(unix: number): string {
	const elapsed = GLib.get_real_time() - unix * GLib.USEC_PER_SEC;

	if (elapsed < GLib.TIME_SPAN_MINUTE) {
		return "now";
	}

	if (elapsed < GLib.TIME_SPAN_HOUR) {
		return `${Math.floor(elapsed / GLib.TIME_SPAN_MINUTE)} min ago`;
	}

	return `${Math.floor(elapsed / GLib.TIME_SPAN_HOUR)} h ago`;
}

function sweptNotification(
	previous: Notifd.Notification | undefined,
	next: Notifd.Notification,
) {
	if (previous === undefined || !next.resident) {
		return null;
	}

	if (previous.summary === next.summary && previous.body === next.body) {
		return null;
	}

	return previous;
}

function ToastHeader({
	n,
	dismiss,
	gap,
	paused,
}: {
	n: Notifd.Notification;
	dismiss: () => void;
	gap: number;
	paused: Accessor<boolean>;
}) {
	const app = n.appName || "Unknown";
	const ago = createPoll(timeAgo(n.time), MINUTE_MS, () => timeAgo(n.time));

	return (
		<Gtk.Box class="toast-header" spacing={gap}>
			{Boolean(n.appIcon) && <AppIcon icon={n.appIcon} />}
			<Gtk.Label
				class="toast-meta"
				ellipsize={END}
				hexpand={true}
				label={ago.as((text) => `${app} · ${text}`)}
				xalign={0}
			/>
			<Gtk.Label class="toast-paused" label="Paused" visible={paused} />
			{n.urgency === Notifd.Urgency.CRITICAL && (
				<Gtk.Label class="toast-tag" label="Critical" />
			)}
			<Gtk.Button
				class="toast-close"
				iconName="window-close-symbolic"
				onClicked={dismiss}
			/>
		</Gtk.Box>
	);
}

function CountdownBar({ countdown }: { countdown: Countdown }) {
	return (
		<Gtk.ProgressBar
			canTarget={false}
			class="toast-timer"
			fraction={countdown.left}
			slot="overlay"
			valign={Gtk.Align.END}
			visible={countdown.running}
		/>
	);
}

function ToastCard({
	n,
	swept,
	dismiss,
	config,
	hovered,
	clicked,
}: {
	n: Notifd.Notification;
	swept: Notifd.Notification | null;
	dismiss: () => void;
	config: NotifConfig;
	hovered: Accessor<boolean>;
	clicked: Clicked;
}) {
	const countdown = createCountdown(
		toastTimeout(n, config.timeouts),
		hovered,
		dismiss,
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
	config,
}: {
	n: Accessor<Notifd.Notification>;
	dismiss: () => void;
	config: NotifConfig;
}) {
	const [hovered, setHovered] = createState(false);
	const clicked = createClicked();
	const shown = computed<Shown>((previous) => {
		const current = n();

		return { n: current, swept: sweptNotification(previous?.n, current) };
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
						hovered={hovered}
						n={current.n}
						swept={current.swept}
					/>
				)}
			</With>
		</Gtk.Box>
	);
}
