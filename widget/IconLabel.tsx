import Gtk from "gi://Gtk?version=4.0";
import type { Accessor } from "gnim";

interface IconLabelProps {
	class: string;
	icon?: string;
	label: string | Accessor<string>;
	labelWidthChars?: number;
}

export function IconLabel({
	class: cls,
	icon,
	label,
	labelWidthChars,
}: IconLabelProps) {
	return (
		<Gtk.Box class={cls}>
			{Boolean(icon) && <Gtk.Label class="icon-label-icon" label={icon} />}
			<Gtk.Label
				class="icon-label-text"
				label={label}
				maxWidthChars={labelWidthChars ?? -1}
				widthChars={labelWidthChars ?? -1}
				xalign={0}
			/>
		</Gtk.Box>
	);
}
