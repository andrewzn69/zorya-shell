import GLib from "gi://GLib";
import type { CpuConfig } from "@lib/types";
import { parseDuration } from "@lib/units";
import type { WidgetProps } from "@widget/defineWidget";
import { SysInfo } from "@widget/SysInfo";

const IDLE_FIELD = 3;
const IOWAIT_FIELD = 4;
// guest and guest_nice are already part of user and nice
const COUNTED_FIELDS = 8;
const MAX_PERCENT = 100;
const WHITESPACE = /\s+/u;

interface Sample {
	idle: number;
	total: number;
}

function readSample(): Sample {
	const [, contents] = GLib.file_get_contents("/proc/stat");
	const [cpuLine] = new TextDecoder().decode(contents).split("\n");
	const [, ...fields] = cpuLine.trim().split(WHITESPACE);
	const ticks = fields.slice(0, COUNTED_FIELDS).map(Number);
	return {
		idle: ticks[IDLE_FIELD] + ticks[IOWAIT_FIELD],
		total: ticks.reduce((sum, value) => sum + value, 0),
	};
}

export function Cpu({ config }: WidgetProps<CpuConfig>) {
	let previous: Sample | null = null;

	const poll = () => {
		const current = readSample();
		let percent = 0;
		if (previous) {
			const busy =
				1 - (current.idle - previous.idle) / (current.total - previous.total);
			percent = Math.round(busy * MAX_PERCENT);
		}
		previous = current;
		return `${Math.max(0, Math.min(MAX_PERCENT, percent))}%`;
	};

	return (
		<SysInfo
			class="cpu-container"
			icon={config.icon}
			initial="0%"
			interval={parseDuration(config.interval)}
			poll={poll}
			settings={config}
		/>
	);
}
