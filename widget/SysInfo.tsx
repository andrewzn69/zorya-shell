import { createPoll } from "@lib/poll";
import { IconLabel } from "@widget/IconLabel";

interface SysInfoProps {
	class: string; // container class for the box
	initial: string; // value shown before the first poll
	poll: () => string; // produces the display string
	icon?: string; // optional glyph rendered before the value
	interval?: number; // poll interval in ms, default 2000
	valueWidth?: number; // fixed char width for the value, avoids width jitter
}

export function SysInfo({
	class: cls,
	initial,
	poll,
	icon,
	interval = 2000,
	valueWidth,
}: SysInfoProps) {
	const value = createPoll(initial, interval, poll);

	return (
		<IconLabel
			class={cls}
			icon={icon}
			label={value}
			labelWidthChars={valueWidth}
		/>
	);
}
