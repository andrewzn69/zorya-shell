import { createPoll } from "@lib/poll";
import type { IconLabelSettings } from "@lib/types";
import { IconLabel } from "@widget/IconLabel";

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
