import GLib from "gi://GLib";
import { config } from "@lib/config";
import { formatBytes, KIB, parseDuration } from "@lib/units";
import { SysInfo } from "@widget/SysInfo";

function readRamUsed(): number {
	const [, b] = GLib.file_get_contents("/proc/meminfo");
	const text = new TextDecoder().decode(b);
	const get = (k: string) =>
		Number.parseInt(
			text.match(new RegExp(`${k}:\\s+(\\d+)`, "u"))?.[1] ?? "0",
			10,
		);
	return (get("MemTotal") - get("MemAvailable")) * KIB;
}

export function Ram() {
	return (
		<SysInfo
			class="ram-container"
			icon={config.widgets.ram.icon}
			initial="0.0 GiB"
			interval={parseDuration(config.widgets.ram.interval)}
			poll={() => formatBytes(readRamUsed(), 1)}
		/>
	);
}
