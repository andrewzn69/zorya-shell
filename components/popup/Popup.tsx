import Gtk from "gi://Gtk?version=4.0";
import type { BarSlot } from "@bar/types";
import type { GnimNode } from "gnim";
import type { JSX } from "gnim/jsx-runtime";
import type { PopupConfig } from "./types";

// popups on left and right slots grow away from screen edge
const ALIGN_BY_SLOT: Record<BarSlot, Gtk.Align> = {
	left: Gtk.Align.START,
	center: Gtk.Align.CENTER,
	right: Gtk.Align.END,
};

interface PopupProps {
	name: string;
	settings: PopupConfig;
	barSlot: BarSlot;
	trigger: JSX.Element;
	children: GnimNode;
}

export function Popup({
	name,
	settings,
	barSlot,
	trigger,
	children,
}: PopupProps) {
	if (!settings.enabled) {
		return trigger;
	}

	return (
		<Gtk.MenuButton
			child={trigger}
			class={`popup-button ${name}-popup-button`}
			popover={
				<Gtk.Popover
					class={`popup ${name}-popup`}
					halign={ALIGN_BY_SLOT[barSlot]}
					hasArrow={false}
					ref={(self) => self.set_offset(0, settings.offset)}
					widthRequest={settings.width}
				>
					<Gtk.Box orientation={Gtk.Orientation.VERTICAL}>{children}</Gtk.Box>
				</Gtk.Popover>
			}
		/>
	);
}
