import Gtk from "gi://Gtk?version=4.0";
import type { IconLabelSettings, IconPosition } from "@lib/types";
import type { Accessor } from "gnim";

interface IconLabelProps {
	class: string;
	icon?: string;
	label: string | Accessor<string>;
	labelWidthChars?: number;
	settings: IconLabelSettings;
}

function textClass(hasIcon: boolean, iconPosition: IconPosition): string {
	if (!hasIcon) {
		return "icon-label-text";
	}
	if (iconPosition === "end") {
		return "icon-label-text before-icon";
	}
	return "icon-label-text after-icon";
}

export function IconLabel({
	class: cls,
	icon,
	label,
	labelWidthChars,
	settings,
}: IconLabelProps) {
	const hasIcon = Boolean(icon);
	const iconWidget = hasIcon && (
		<Gtk.Label class="icon-label-icon" label={icon} />
	);
	return (
		<Gtk.Box class={cls}>
			{settings.iconPosition === "start" && iconWidget}
			<Gtk.Label
				class={textClass(hasIcon, settings.iconPosition)}
				label={label}
				maxWidthChars={labelWidthChars ?? -1}
				widthChars={labelWidthChars ?? -1}
				xalign={0}
			/>
			{settings.iconPosition === "end" && iconWidget}
		</Gtk.Box>
	);
}
