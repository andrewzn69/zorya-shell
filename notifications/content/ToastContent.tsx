import type Notifd from "gi://AstalNotifd";
import Gtk from "gi://Gtk?version=4.0";
import type { NotifConfig } from "@notifications/config";
import { ToastImage } from "@notifications/image/ToastImage";
import { bodyMarkup } from "./markup";

const { VERTICAL } = Gtk.Orientation;

function ToastText({
	n,
	config,
}: {
	n: Notifd.Notification;
	config: NotifConfig;
}) {
	const body = bodyMarkup(n.body.trim());

	return (
		<Gtk.Box hexpand={true} orientation={VERTICAL}>
			<Gtk.Label
				class="toast-summary"
				label={n.summary}
				maxWidthChars={config.maxChars}
				wrap={true}
				xalign={0}
			/>
			{Boolean(body) && (
				<Gtk.Label
					class="toast-body"
					label={body}
					maxWidthChars={config.maxChars}
					useMarkup={true}
					wrap={true}
					xalign={0}
				/>
			)}
		</Gtk.Box>
	);
}

function SweepText({
	n,
	swept,
	config,
}: {
	n: Notifd.Notification;
	swept: Notifd.Notification;
	config: NotifConfig;
}) {
	return (
		<Gtk.Overlay overflow={Gtk.Overflow.HIDDEN}>
			<Gtk.Box class="toast-new-text">
				<ToastText config={config} n={n} />
			</Gtk.Box>
			<Gtk.Box
				canTarget={false}
				class="toast-old-text"
				slot="overlay"
				valign={Gtk.Align.START}
			>
				<ToastText config={config} n={swept} />
			</Gtk.Box>
			{config.motion.update === "sweep" && (
				<Gtk.Box canTarget={false} class="toast-sweep" slot="overlay" />
			)}
		</Gtk.Overlay>
	);
}

export function ToastContent({
	n,
	swept,
	config,
}: {
	n: Notifd.Notification;
	swept: Notifd.Notification | null;
	config: NotifConfig;
}) {
	return (
		<Gtk.Box class="toast-content" spacing={config.spacing.gap}>
			{swept === null && <ToastText config={config} n={n} />}
			{swept !== null && <SweepText config={config} n={n} swept={swept} />}
			<ToastImage config={config.image} n={n} />
		</Gtk.Box>
	);
}
