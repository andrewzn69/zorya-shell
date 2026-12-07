import GLib from "gi://GLib";
import { config, iconLabelSettings } from "@lib/config";
import { createPoll } from "@lib/poll";
import { parseDuration } from "@lib/units";
import { IconLabel } from "@widget/IconLabel";

export function Clock() {
	const { format, icon, interval } = config.widgets.clock;

	const formatTime = () => GLib.DateTime.new_now_local()?.format(format) ?? "";

	const time = createPoll(formatTime(), parseDuration(interval), formatTime);

	return (
		<IconLabel
			class="clock-container"
			icon={icon}
			label={time}
			settings={iconLabelSettings(config.widgets.clock)}
		/>
	);
}
