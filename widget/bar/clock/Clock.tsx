import GLib from "gi://GLib";
import { createPoll } from "@lib/poll";
import type { ClockConfig } from "@lib/types";
import { parseDuration } from "@lib/units";
import type { WidgetProps } from "@widget/defineWidget";
import { IconLabel } from "@widget/IconLabel";

export function Clock({ config }: WidgetProps<ClockConfig>) {
	const { format, icon, interval } = config;

	const formatTime = () => GLib.DateTime.new_now_local()?.format(format) ?? "";

	const time = createPoll(formatTime(), parseDuration(interval), formatTime);

	return (
		<IconLabel
			class="clock-container"
			icon={icon}
			label={time}
			settings={config}
		/>
	);
}
