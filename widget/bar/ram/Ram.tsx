import GLib from "gi://GLib";
import { config } from "@lib/config";
import { formatBytes, KIB, parseDuration } from "@lib/units";
import { SysInfo } from "@widget/SysInfo";

const MAX_PERCENT = 100;

interface MemInfo {
	total: number;
	available: number;
}

function readMemInfo(): MemInfo {
	const [, b] = GLib.file_get_contents("/proc/meminfo");
	const text = new TextDecoder().decode(b);
	const get = (k: string) =>
		Number.parseInt(
			text.match(new RegExp(`${k}:\\s+(\\d+)`, "u"))?.[1] ?? "0",
			10,
		);
	return { total: get("MemTotal"), available: get("MemAvailable") };
}

export function Ram() {
	const { format, icon, interval } = config.widgets.ram;

	const poll = () => {
		const { total, available } = readMemInfo();
		const used = total - available;
		if (format === "percent") {
			return `${Math.round((used / total) * MAX_PERCENT)}%`;
		}
		return formatBytes(used * KIB, 1);
	};

	return (
		<SysInfo
			class="ram-container"
			icon={icon}
			initial={poll()}
			interval={parseDuration(interval)}
			poll={poll}
		/>
	);
}
