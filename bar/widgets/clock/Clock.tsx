import GLib from "gi://GLib";
import type { WidgetProps } from "@bar/defineWidget";
import { IconLabel } from "@components/icon-label/IconLabel";
import { createPoll } from "@lib/poll";
import { parseDuration } from "@lib/units";
import type { ClockConfig } from "./config";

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
