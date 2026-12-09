import Astal from "gi://Astal?version=4.0";
import Notifd from "gi://AstalNotifd";
import type Gdk from "gi://Gdk?version=4.0";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import { app } from "@lib/app";
import { createState, For, onCleanup } from "gnim";
import type { Corner, NotifConfig } from "./config";
import { toastTimeout } from "./timeouts";

const notifd = Notifd.get_default();

const { VERTICAL } = Gtk.Orientation;
const { TOP, BOTTOM, LEFT, RIGHT } = Astal.WindowAnchor;
const CORNER: Record<Corner, { anchor: number; valign: Gtk.Align }> = {
	"top-left": { anchor: TOP | LEFT, valign: Gtk.Align.START },
	"top-right": { anchor: TOP | RIGHT, valign: Gtk.Align.START },
	"bottom-left": { anchor: BOTTOM | LEFT, valign: Gtk.Align.END },
	"bottom-right": { anchor: BOTTOM | RIGHT, valign: Gtk.Align.END },
};

function time(unix: number, format = "%H:%M") {
	return GLib.DateTime.new_from_unix_local(unix)?.format(format) ?? "";
}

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

function Notification({
	n,
	dismiss,
	config,
}: {
	n: Notifd.Notification;
	dismiss: () => void;
	config: NotifConfig;
}) {
	const timeout = toastTimeout(n, config.timeouts);

	if (timeout !== null) {
		const timer = setTimeout(dismiss, timeout);
		onCleanup(() => clearTimeout(timer));
	}

	return (
		<Gtk.Box
			class={`Notification ${urgency(n)}`}
			orientation={VERTICAL}
			widthRequest={config.width}
		>
			<Gtk.Button class="notif-click" onClicked={dismiss}>
				<Gtk.Box orientation={VERTICAL}>
					<Gtk.Box class="header">
						{Boolean(n.appIcon) && (
							<Gtk.Image class="app-icon" iconName={n.appIcon} />
						)}
						<Gtk.Label
							class="app-name"
							hexpand={true}
							label={n.appName || "Unknown"}
							xalign={0}
						/>
						<Gtk.Label class="time" label={time(n.time)} xalign={1} />
					</Gtk.Box>
					<Gtk.Box class="separator" />
					<Gtk.Box class="content">
						{Boolean(n.image) && fileExists(n.image) && (
							<Gtk.Image class="image" file={n.image} />
						)}
						<Gtk.Box orientation={VERTICAL}>
							<Gtk.Label class="summary" label={n.summary} xalign={0} />
							{Boolean(n.body) && (
								<Gtk.Label
									class="body"
									label={n.body}
									maxWidthChars={config.maxChars}
									useMarkup={true}
									wrap={true}
									xalign={0}
								/>
							)}
						</Gtk.Box>
					</Gtk.Box>
				</Gtk.Box>
			</Gtk.Button>
			{n.actions.length > 0 && (
				<Gtk.Box class="actions">
					{n.actions.map(({ label, id }) => (
						<Gtk.Button hexpand={true} onClicked={() => n.invoke(id)}>
							<Gtk.Label hexpand={true} label={label} />
						</Gtk.Button>
					))}
				</Gtk.Box>
			)}
		</Gtk.Box>
	);
}

function createToastList(maxVisible: number) {
	// daemon would otherwise resolve notifications when their app's timeout ends
	notifd.ignoreTimeout = true;

	const [notifications, setNotifications] = createState<Notifd.Notification[]>(
		[],
	);

	const dismiss = (n: Notifd.Notification) => {
		setNotifications((ns) => ns.filter((x) => x.id !== n.id));
		n.dismiss();
	};

	const show = (n: Notifd.Notification) => {
		const shown = [...notifications.peek(), n];
		setNotifications(shown.slice(-maxVisible));

		for (const old of shown.slice(0, -maxVisible)) {
			old.dismiss();
		}
	};

	const notifiedHandler = notifd.connect(
		"notified",
		(_: Notifd.Notifd, id: number, replaced: boolean) => {
			const n = notifd.get_notification(id);
			if (!n) {
				return;
			}
			if (replaced && notifications.peek().some((x) => x.id === id)) {
				setNotifications((ns) =>
					ns.map((x) => {
						if (x.id === id) {
							return n;
						}
						return x;
					}),
				);
			} else {
				show(n);
			}
		},
	);
	const resolvedHandler = notifd.connect(
		"resolved",
		(_: Notifd.Notifd, id: number) => {
			setNotifications((ns) => ns.filter((x) => x.id !== id));
		},
	);
	onCleanup(() => {
		notifd.disconnect(notifiedHandler);
		notifd.disconnect(resolvedHandler);
	});

	return { notifications, dismiss };
}

export function Notifications({
	config,
	monitor,
}: {
	config: NotifConfig;
	monitor: Gdk.Monitor;
}) {
	const { notifications, dismiss } = createToastList(config.maxVisible);

	// newest toast sits farthest from corner
	const fromBottom = CORNER[config.corner].valign === Gtk.Align.END;
	const toasts = notifications.as((ns) => {
		if (fromBottom) {
			return [...ns].reverse();
		}

		return ns;
	});

	return (
		<Astal.Window
			anchor={CORNER[config.corner].anchor}
			application={app}
			class="Notifications"
			exclusivity={Astal.Exclusivity.NORMAL}
			gdkmonitor={monitor}
			layer={Astal.Layer.OVERLAY}
			name="notifications"
			visible={notifications.as((ns) => ns.length > 0)}
		>
			<Gtk.Box
				orientation={VERTICAL}
				spacing={8}
				valign={CORNER[config.corner].valign}
			>
				<For each={toasts}>
					{(n: Notifd.Notification) => (
						<Notification config={config} dismiss={() => dismiss(n)} n={n} />
					)}
				</For>
			</Gtk.Box>
		</Astal.Window>
	);
}
