import type Notifd from "gi://AstalNotifd";
import Gtk from "gi://Gtk?version=4.0";
import Pango from "gi://Pango";
import type { Accessor } from "gnim";

const { END } = Pango.EllipsizeMode;

export function ToastActions({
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

export function ToastResult({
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
