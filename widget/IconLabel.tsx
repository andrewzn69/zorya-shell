import Gtk from "gi://Gtk?version=4.0";
import type { IconLabelSettings, IconPosition } from "@lib/types";
import { type Accessor, createState } from "gnim";

interface IconLabelProps {
	class: string;
	icon?: string | Accessor<string>;
	label: string | Accessor<string>;
	labelWidthChars?: number;
	settings: IconLabelSettings;
	hovered?: Accessor<boolean>;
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

function slideTransition(
	iconPosition: IconPosition,
): Gtk.RevealerTransitionType {
	if (iconPosition === "end") {
		return Gtk.RevealerTransitionType.SLIDE_LEFT;
	}
	return Gtk.RevealerTransitionType.SLIDE_RIGHT;
}

export function IconLabel({
	class: cls,
	icon,
	label,
	labelWidthChars,
	settings,
	hovered,
}: IconLabelProps) {
	const hasIcon = Boolean(icon);
	const [pointerInside, setPointerInside] = createState(false);

	const iconWidget = hasIcon && (
		<Gtk.Label class="icon-label-icon" label={icon} />
	);

	const text = (
		<Gtk.Label
			class={textClass(hasIcon, settings.iconPosition)}
			label={label}
			maxWidthChars={labelWidthChars ?? -1}
			widthChars={labelWidthChars ?? -1}
			xalign={0}
		/>
	);

	let textWidget = text;

	if (hasIcon && settings.label === "hover") {
		textWidget = (
			<Gtk.Revealer
				revealChild={hovered ?? pointerInside}
				transitionType={slideTransition(settings.iconPosition)}
			>
				{text}
			</Gtk.Revealer>
		);
	}

	return (
		<Gtk.Box class={cls}>
			<Gtk.EventControllerMotion
				onNotifyContainsPointer={(self) =>
					setPointerInside(self.containsPointer)
				}
			/>
			{settings.iconPosition === "start" && iconWidget}
			{textWidget}
			{settings.iconPosition === "end" && iconWidget}
		</Gtk.Box>
	);
}
