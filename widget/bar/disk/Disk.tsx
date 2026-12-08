import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { DiskConfig } from "@lib/types";
import { formatBytes, parseDuration } from "@lib/units";
import type { WidgetProps } from "@widget/defineWidget";
import { SysInfo } from "@widget/SysInfo";

const MAX_PERCENT = 100;
const UNREADABLE = "?";
const ATTRIBUTES = [
	Gio.FILE_ATTRIBUTE_FILESYSTEM_FREE,
	Gio.FILE_ATTRIBUTE_FILESYSTEM_USED,
].join(",");

interface DiskSpace {
	free: number;
	used: number;
}

function readDiskSpace(path: string): DiskSpace {
	const file = Gio.File.new_for_path(path);
	const info = file.query_filesystem_info(ATTRIBUTES, null);

	return {
		free: info.get_attribute_uint64(Gio.FILE_ATTRIBUTE_FILESYSTEM_FREE),
		used: info.get_attribute_uint64(Gio.FILE_ATTRIBUTE_FILESYSTEM_USED),
	};
}

export function Disk({ config }: WidgetProps<DiskConfig>) {
	const { format, icon, interval, mount, show } = config;
	let failing = false;

	const formatSpace = ({ free, used }: DiskSpace) => {
		// size counts blocks reserved for root that free and used leave out
		const total = free + used;

		// pseudo filesystems report no blocks at all
		if (total === 0) {
			return UNREADABLE;
		}

		let amount = free;

		if (show === "used") {
			amount = used;
		}

		if (format === "percent") {
			return `${Math.round((amount / total) * MAX_PERCENT)}%`;
		}

		return formatBytes(amount, 0);
	};

	const poll = () => {
		try {
			const space = readDiskSpace(mount);
			failing = false;
			return formatSpace(space);
		} catch (e) {
			if (!(e instanceof GLib.Error)) {
				throw e;
			}

			if (!failing) {
				console.warn(`zorya: cannot read disk space for ${mount}:`, e);
			}

			failing = true;
			return UNREADABLE;
		}
	};

	return (
		<SysInfo
			class="disk-container"
			icon={icon}
			initial={poll()}
			interval={parseDuration(interval)}
			poll={poll}
			settings={config}
		/>
	);
}
