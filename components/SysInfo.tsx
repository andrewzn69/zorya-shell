import { IconLabel } from "@components/icon-label/IconLabel";
import type { IconLabelSettings } from "@components/icon-label/types";
import { createPoll } from "@lib/poll";

interface SysInfoProps {
	class: string; // container class for the box
	initial: string; // value shown before the first poll
	poll: () => string; // produces the display string
	icon?: string; // optional glyph shown next to value
	interval?: number; // poll interval in ms, default 2000
	settings: IconLabelSettings;
}

export function SysInfo({
	class: cls,
	initial,
	poll,
	icon,
	interval = 2000,
	settings,
}: SysInfoProps) {
	const value = createPoll(initial, interval, poll);

	return (
		<IconLabel class={cls} icon={icon} label={value} settings={settings} />
	);
}
