import type Notifd from "gi://AstalNotifd";
import Gtk from "gi://Gtk?version=4.0";
import Pango from "gi://Pango";
import type { Align } from "@notifications/config";
import type { Accessor } from "gnim";

const { END } = Pango.EllipsizeMode;

const HALIGN: Record<Align, Gtk.Align> = {
	fill: Gtk.Align.FILL,
	start: Gtk.Align.START,
	center: Gtk.Align.CENTER,
	end: Gtk.Align.END,
};

function clickedClasses(clicked: string | null, id: string) {
	if (clicked === id) {
		return ["clicked"];
	}

	return [];
}

export function ToastActions({
	actions,
	align,
	gap,
	clicked,
	visible,
	onAction,
}: {
	actions: Notifd.Action[];
	align: Align;
	gap: number;
	clicked: Accessor<string | null>;
	visible: Accessor<boolean>;
	onAction: (action: Notifd.Action) => void;
}) {
	return (
		<Gtk.Box
			class="toast-actions"
			halign={HALIGN[align]}
			spacing={gap}
			visible={visible}
		>
			{actions.map((action) => (
				<Gtk.Button
					class={clicked.as((id) => clickedClasses(id, action.id))}
					hexpand={align === "fill"}
					onClicked={() => onAction(action)}
				>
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
