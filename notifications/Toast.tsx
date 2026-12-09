import Notifd from "gi://AstalNotifd";
import Gdk from "gi://Gdk?version=4.0";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import Pango from "gi://Pango";
import { createPoll } from "@lib/poll";
import { type Accessor, createState } from "gnim";
import type { NotifConfig } from "./config";
import { createCountdown } from "./countdown";
import { toastTimeout } from "./timeouts";

const { VERTICAL } = Gtk.Orientation;
const { END } = Pango.EllipsizeMode;

const MINUTE_MS = GLib.TIME_SPAN_MINUTE / GLib.TIME_SPAN_MILLISECOND;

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

function ToastActions({
	n,
	actions,
	gap,
}: {
	n: Notifd.Notification;
	actions: Notifd.Action[];
	gap: number;
}) {
	return (
		<Gtk.Box class="toast-actions" spacing={gap}>
			{actions.map(({ label, id }) => (
				<Gtk.Button hexpand={true} onClicked={() => n.invoke(id)}>
					<Gtk.Label ellipsize={END} label={label} />
				</Gtk.Button>
			))}
		</Gtk.Box>
	);
}

function CountdownBar({
	ms,
	paused,
	dismiss,
}: {
	ms: number;
	paused: Accessor<boolean>;
	dismiss: () => void;
}) {
	const left = createCountdown(ms, paused, dismiss);

	return (
		<Gtk.ProgressBar
			canTarget={false}
			class="toast-timer"
			fraction={left}
			slot="overlay"
			valign={Gtk.Align.END}
		/>
	);
}

export function Toast({
	n,
	dismiss,
	config,
}: {
	n: Notifd.Notification;
	dismiss: () => void;
	config: NotifConfig;
}) {
	const timeout = toastTimeout(n, config.timeouts);
	const [hovered, setHovered] = createState(false);
	// only toasts that close by themselves have a countdown to pause
	const paused = hovered.as((isHovered) => isHovered && timeout !== null);

	const hasDefault = n.actions.some(({ id }) => id === DEFAULT_ACTION);
	const buttons = n.actions.filter(({ id }) => id !== DEFAULT_ACTION);

	const clickBody = () => {
		if (hasDefault) {
			n.invoke(DEFAULT_ACTION);
		}

		dismiss();
	};

	return (
		<Gtk.Overlay
			class={`toast ${urgency(n)}`}
			overflow={Gtk.Overflow.HIDDEN}
			widthRequest={config.width}
		>
			<Gtk.EventControllerMotion
				onNotifyContainsPointer={(self) => setHovered(self.containsPointer)}
			/>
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
				{buttons.length > 0 && (
					<ToastActions actions={buttons} gap={config.spacing.gap} n={n} />
				)}
			</Gtk.Box>
			{timeout !== null && (
				<CountdownBar dismiss={dismiss} ms={timeout} paused={paused} />
			)}
		</Gtk.Overlay>
	);
}
