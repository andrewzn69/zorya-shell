import Gtk from "gi://Gtk?version=4.0";
import type { PopupConfig } from "@components/popup/types";
import { type Accessor, computed, createState, type GnimNode } from "gnim";
import type { JSX } from "gnim/jsx-runtime";
import type { IconLabelSettings, IconPosition } from "./types";

interface SharedProps {
	class: string;
	icon?: string | Accessor<string>;
	settings: IconLabelSettings & { popup?: Pick<PopupConfig, "enabled"> };
	hovered?: Accessor<boolean>;
	popup?: (open: Accessor<boolean>) => JSX.Element;
}

interface LabelProps extends SharedProps {
	label: string | Accessor<string>;
	labelWidthChars?: number;
}

// for text that plain label can't show
interface ChildProps extends SharedProps {
	children: GnimNode;
}

type IconLabelProps = LabelProps | ChildProps;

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

function textContent(props: IconLabelProps, className: string) {
	if ("children" in props) {
		return <Gtk.Box class={className}>{props.children}</Gtk.Box>;
	}
	return (
		<Gtk.Label
			class={className}
			label={props.label}
			maxWidthChars={props.labelWidthChars ?? -1}
			widthChars={props.labelWidthChars ?? -1}
			xalign={0}
		/>
	);
}

export function IconLabel(props: IconLabelProps) {
	const { class: cls, icon, settings, hovered, popup } = props;
	const hasIcon = Boolean(icon);
	const [pointerInside, setPointerInside] = createState(false);
	const [open, setOpen] = createState(false);
	const pointerOver = hovered ?? pointerInside;

	const iconWidget = hasIcon && (
		<Gtk.Label class="icon-label-icon" label={icon} />
	);

	const text = textContent(props, textClass(hasIcon, settings.iconPosition));

	let textWidget = text;

	if (hasIcon && settings.label === "hover") {
		textWidget = (
			<Gtk.Revealer
				revealChild={computed(() => pointerOver() || open())}
				transitionType={slideTransition(settings.iconPosition)}
			>
				{text}
			</Gtk.Revealer>
		);
	}

	const motion = (
		<Gtk.EventControllerMotion
			onNotifyContainsPointer={(self) => setPointerInside(self.containsPointer)}
		/>
	);

	const content = [
		settings.iconPosition === "start" && iconWidget,
		textWidget,
		settings.iconPosition === "end" && iconWidget,
	];

	if (!(popup && settings.popup?.enabled)) {
		return (
			<Gtk.Box class={cls}>
				{motion}
				{content}
			</Gtk.Box>
		);
	}

	return (
		<Gtk.MenuButton
			child={<Gtk.Box>{content}</Gtk.Box>}
			class={`popup-button ${cls}`}
			onNotifyActive={(self) => setOpen(self.active)}
			popover={popup(open)}
		>
			{motion}
		</Gtk.MenuButton>
	);
}
