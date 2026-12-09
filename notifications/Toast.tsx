import Notifd from "gi://AstalNotifd";
import Gdk from "gi://Gdk?version=4.0";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import Pango from "gi://Pango";
import { createPoll } from "@lib/poll";
import { type Accessor, computed, createState, With } from "gnim";
import type { NotifConfig } from "./config";
import { type Countdown, createCountdown } from "./countdown";
import { PROGRESS_DONE, progressValue } from "./progress";
import { toastTimeout } from "./timeouts";

const { VERTICAL } = Gtk.Orientation;
const { END } = Pango.EllipsizeMode;

const MINUTE_MS = GLib.TIME_SPAN_MINUTE / GLib.TIME_SPAN_MILLISECOND;
const RESULT_MS = 2200;

// notification spec uses this id for a click on toast itself
const DEFAULT_ACTION = "default";

function fileExists(path: string) {
	return GLib.file_test(path, GLib.FileTest.EXISTS);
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

// symbolic icons take their color from css
function iconName(name: string) {
	const display = Gdk.Display.get_default();
	const symbolic = `${name}-symbolic`;

	if (display && Gtk.IconTheme.get_for_display(display).has_icon(symbolic)) {
		return symbolic;
	}

	return name;
}

function AppIcon({ icon }: { icon: string }) {
	if (GLib.path_is_absolute(icon)) {
		return <Gtk.Image class="toast-icon" file={icon} />;
	}

	return <Gtk.Image class="toast-icon" iconName={iconName(icon)} />;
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

// picture isn't measured as an overlay child and can't stretch toast
function Thumbnail({ path, size }: { path: string; size: number }) {
	return (
		<Gtk.Overlay
			class="toast-image"
			overflow={Gtk.Overflow.HIDDEN}
			valign={Gtk.Align.START}
		>
			<Gtk.Box heightRequest={size} widthRequest={size} />
			<Gtk.Picture
				contentFit={Gtk.ContentFit.COVER}
				file={Gio.File.new_for_path(path)}
				slot="overlay"
			/>
		</Gtk.Overlay>
	);
}

function ToastContent({
	n,
	config,
}: {
	n: Notifd.Notification;
	config: NotifConfig;
}) {
	return (
		<Gtk.Box class="toast-content" spacing={config.spacing.gap}>
			<Gtk.Box hexpand={true} orientation={VERTICAL}>
				<Gtk.Label
					class="toast-summary"
					label={n.summary}
					maxWidthChars={config.maxChars}
					wrap={true}
					xalign={0}
				/>
				{Boolean(n.body) && (
					<Gtk.Label
						class="toast-body"
						label={n.body}
						maxWidthChars={config.maxChars}
						useMarkup={true}
						wrap={true}
						xalign={0}
					/>
				)}
			</Gtk.Box>
			{Boolean(n.image) && fileExists(n.image) && (
				<Thumbnail path={n.image} size={config.imageSize} />
			)}
		</Gtk.Box>
	);
}

function ProgressMeter({ value }: { value: number }) {
	return (
		<Gtk.Box class="toast-progress" orientation={VERTICAL}>
			<Gtk.ProgressBar class="toast-meter" fraction={value / PROGRESS_DONE} />
			<Gtk.Label
				class="toast-progress-label"
				label={`${Math.round(value)}%`}
				xalign={0}
			/>
		</Gtk.Box>
	);
}

function ToastActions({
	actions,
	gap,
	visible,
	onAction,
}: {
	actions: Notifd.Action[];
	gap: number;
	visible: Accessor<boolean>;
	onAction: (action: Notifd.Action) => void;
}) {
	return (
		<Gtk.Box class="toast-actions" spacing={gap} visible={visible}>
			{actions.map((action) => (
				<Gtk.Button hexpand={true} onClicked={() => onAction(action)}>
					<Gtk.Label ellipsize={END} label={action.label} />
				</Gtk.Button>
			))}
		</Gtk.Box>
	);
}

function ToastResult({
	text,
	gap,
}: {
	text: Accessor<string | null>;
	gap: number;
}) {
	return (
		<Gtk.Box
			class="toast-result"
			spacing={gap}
			visible={text.as((value) => value !== null)}
		>
			<Gtk.Image iconName="object-select-symbolic" />
			<Gtk.Label
				ellipsize={END}
				label={text.as((value) => value ?? "")}
				xalign={0}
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
	dismiss,
	config,
	hovered,
}: {
	n: Notifd.Notification;
	dismiss: () => void;
	config: NotifConfig;
	hovered: Accessor<boolean>;
}) {
	const [result, setResult] = createState<string | null>(null);
	const countdown = createCountdown(
		toastTimeout(n, config.timeouts),
		hovered,
		dismiss,
	);
	const paused = computed(() => hovered() && countdown.running());
	const progress = progressValue(n);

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
					<ToastContent config={config} n={n} />
				</Gtk.Button>
				{progress !== null && <ProgressMeter value={progress} />}
				{buttons.length > 0 && (
					<ToastActions
						actions={buttons}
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

// hover state outlives card, which is rebuilt on each replace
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

	return (
		<Gtk.Box>
			<Gtk.EventControllerMotion
				onNotifyContainsPointer={(self) => setHovered(self.containsPointer)}
			/>
			<With value={n}>
				{(current: Notifd.Notification) => (
					<ToastCard
						config={config}
						dismiss={dismiss}
						hovered={hovered}
						n={current}
					/>
				)}
			</With>
		</Gtk.Box>
	);
}
