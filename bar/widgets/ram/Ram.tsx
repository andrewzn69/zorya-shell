import type { WidgetProps } from "@bar/defineWidget";
import { SysInfo } from "@components/SysInfo";
import { readProcFile } from "@lib/proc";
import { formatBytes, KIB, parseDuration } from "@lib/units";
import type { RamConfig } from "./config";

const MAX_PERCENT = 100;

interface MemInfo {
	total: number;
	available: number;
}

function readMemInfo(): MemInfo {
	const text = readProcFile("/proc/meminfo");
	const get = (k: string) =>
		Number.parseInt(
			text.match(new RegExp(`${k}:\\s+(\\d+)`, "u"))?.[1] ?? "0",
			10,
		);
	return { total: get("MemTotal"), available: get("MemAvailable") };
}

export function Ram({ config }: WidgetProps<RamConfig>) {
	const { format, icon, interval, show } = config;

	const poll = () => {
		const { total, available } = readMemInfo();
		let amount = total - available;

		if (show === "available") {
			amount = available;
		}

		if (format === "percent") {
			return `${Math.round((amount / total) * MAX_PERCENT)}%`;
		}

		return formatBytes(amount * KIB, 1);
	};

	return (
		<SysInfo
			class="ram-container"
			icon={icon}
			initial={poll()}
			interval={parseDuration(interval)}
			poll={poll}
			settings={config}
		/>
	);
}
