import { config } from "@lib/config";
import { createPoll } from "@lib/poll";
import { parseDuration } from "@lib/units";
import { IconLabel } from "@widget/IconLabel";

export function Clock() {
	const { icon, interval } = config.widgets.clock;

	const time = createPoll("", parseDuration(interval), () => {
		const date = new Date();
		return date.toLocaleTimeString("en-US", {
			hour: "2-digit",
			minute: "2-digit",
			hour12: false,
		});
	});

	return <IconLabel class="clock-container" icon={icon} label={time} />;
}
