import type { WidgetProps } from "@bar/defineWidget";
import { IconLabel } from "@components/icon-label/IconLabel";
import { createPoll } from "@lib/poll";
import { readProcFile } from "@lib/proc";
import { parseDuration } from "@lib/units";
import { CpuPopup } from "./CpuPopup";
import type { CpuConfig } from "./config";

const IDLE_FIELD = 3;
const IOWAIT_FIELD = 4;
// guest and guest_nice are already part of user and nice
const COUNTED_FIELDS = 8;
const MAX_PERCENT = 100;
const WHITESPACE = /\s+/u;
const UNREADABLE = "?";

interface Sample {
	idle: number;
	total: number;
}

function readSample(): Sample | null {
	const stat = readProcFile("/proc/stat");
	if (stat === null) {
		return null;
	}

	const [cpuLine] = stat.split("\n");
	const [, ...fields] = cpuLine.trim().split(WHITESPACE);
	const ticks = fields.slice(0, COUNTED_FIELDS).map(Number);

	return {
		idle: ticks[IDLE_FIELD] + ticks[IOWAIT_FIELD],
		total: ticks.reduce((sum, value) => sum + value, 0),
	};
}

export function Cpu({ config, barSlot }: WidgetProps<CpuConfig>) {
	let previous: Sample | null = null;

	const poll = () => {
		const current = readSample();
		if (current === null) {
			return UNREADABLE;
		}

		let percent = 0;
		if (previous) {
			const busy =
				1 - (current.idle - previous.idle) / (current.total - previous.total);
			percent = Math.round(busy * MAX_PERCENT);
		}
		previous = current;

		return `${Math.max(0, Math.min(MAX_PERCENT, percent))}%`;
	};

	const usage = createPoll("0%", parseDuration(config.interval), poll);

	return (
		<IconLabel
			class="cpu-container"
			icon={config.icon}
			label={usage}
			popup={() => (
				<CpuPopup barSlot={barSlot} settings={config.popup} usage={usage} />
			)}
			settings={config}
		/>
	);
}
