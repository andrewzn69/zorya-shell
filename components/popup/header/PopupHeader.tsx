import Gtk from "gi://Gtk?version=4.0";
import type { Accessor } from "gnim";

interface PopupHeaderProps {
	title: string;
	value?: Accessor<string>;
}

export function PopupHeader({ title, value }: PopupHeaderProps) {
	return (
		<Gtk.Box class="popup-header">
			<Gtk.Label class="popup-title" hexpand={true} label={title} xalign={0} />
			{value !== undefined && <Gtk.Label class="popup-value" label={value} />}
		</Gtk.Box>
	);
}
