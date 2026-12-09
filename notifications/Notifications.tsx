import Astal from "gi://Astal?version=4.0";
import Notifd from "gi://AstalNotifd";
import type Gdk from "gi://Gdk?version=4.0";
import Gtk from "gi://Gtk?version=4.0";
import { app } from "@lib/app";
import {
	type Accessor,
	createState,
	For,
	type GnimNode,
	onCleanup,
} from "gnim";
import type { Corner, NotifConfig } from "./config";
import { Toast } from "./Toast";

const notifd = Notifd.get_default();

const { VERTICAL } = Gtk.Orientation;
const { START, END } = Gtk.Align;
const { SLIDE_LEFT, SLIDE_RIGHT } = Gtk.RevealerTransitionType;
const { TOP, BOTTOM, LEFT, RIGHT } = Astal.WindowAnchor;

interface CornerLayout {
	anchor: number;
	valign: Gtk.Align;
	halign: Gtk.Align;
}

const CORNER: Record<Corner, CornerLayout> = {
	"top-left": { anchor: TOP | LEFT, valign: START, halign: START },
	"top-right": { anchor: TOP | RIGHT, valign: START, halign: END },
	"bottom-left": { anchor: BOTTOM | LEFT, valign: END, halign: START },
	"bottom-right": { anchor: BOTTOM | RIGHT, valign: END, halign: END },
};

const WIPE_MS = 300;

// stays in list while its app replaces notification
interface ToastEntry {
	id: number;
	n: Accessor<Notifd.Notification>;
	replace: (n: Notifd.Notification) => void;
}

function createEntry(n: Notifd.Notification): ToastEntry {
	const [current, setCurrent] = createState(n);

	return { id: n.id, n: current, replace: setCurrent };
}

// child stays pinned to screen edge while revealer grows away from it
function wipeTransition(halign: Gtk.Align) {
	if (halign === END) {
		return SLIDE_RIGHT;
	}

	return SLIDE_LEFT;
}

function WipeIn({
	halign,
	children,
}: {
	halign: Gtk.Align;
	children: GnimNode;
}) {
	// revealing before map would skip animation
	return (
		<Gtk.Revealer
			halign={halign}
			onMap={(self) => {
				self.revealChild = true;
			}}
			transitionDuration={WIPE_MS}
			transitionType={wipeTransition(halign)}
		>
			{children}
		</Gtk.Revealer>
	);
}

function createToastList(maxVisible: number) {
	// daemon would otherwise resolve notifications when their app's timeout ends
	notifd.ignoreTimeout = true;

	const [entries, setEntries] = createState<ToastEntry[]>([]);

	const dismiss = (entry: ToastEntry) => {
		setEntries((es) => es.filter((x) => x !== entry));
		entry.n.peek().dismiss();
	};

	const show = (n: Notifd.Notification) => {
		const shown = [...entries.peek(), createEntry(n)];
		setEntries(shown.slice(-maxVisible));

		for (const old of shown.slice(0, -maxVisible)) {
			old.n.peek().dismiss();
		}
	};

	const notifiedHandler = notifd.connect(
		"notified",
		(_: Notifd.Notifd, id: number, replaced: boolean) => {
			const n = notifd.get_notification(id);
			if (!n) {
				return;
			}
			const entry = entries.peek().find((x) => x.id === id);
			if (replaced && entry) {
				entry.replace(n);
			} else {
				show(n);
			}
		},
	);

	const resolvedHandler = notifd.connect(
		"resolved",
		(_: Notifd.Notifd, id: number) => {
			setEntries((es) => es.filter((x) => x.id !== id));
		},
	);

	onCleanup(() => {
		notifd.disconnect(notifiedHandler);
		notifd.disconnect(resolvedHandler);
	});

	return { entries, dismiss };
}

export function Notifications({
	config,
	monitor,
}: {
	config: NotifConfig;
	monitor: Gdk.Monitor;
}) {
	const { entries, dismiss } = createToastList(config.maxVisible);

	// newest toast sits farthest from corner
	const fromBottom = CORNER[config.corner].valign === END;
	const toasts = entries.as((es) => {
		if (fromBottom) {
			return [...es].reverse();
		}

		return es;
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
			visible={entries.as((es) => es.length > 0)}
		>
			<Gtk.Box
				class="toast-stack"
				orientation={VERTICAL}
				spacing={config.spacing.gap}
				valign={CORNER[config.corner].valign}
			>
				<For each={toasts}>
					{(entry: ToastEntry) => (
						<WipeIn halign={CORNER[config.corner].halign}>
							<Toast
								config={config}
								dismiss={() => dismiss(entry)}
								n={entry.n}
							/>
						</WipeIn>
					)}
				</For>
			</Gtk.Box>
		</Astal.Window>
	);
}
