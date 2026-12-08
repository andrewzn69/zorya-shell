import type { ClockConfig } from "./clock/config";
import type { CpuConfig } from "./cpu/config";
import type { DiskConfig } from "./disk/config";
import type { HyprlandWorkspacesConfig } from "./hyprland-workspaces/config";
import type { NetworkConfig } from "./network/config";
import type { PlayerConfig } from "./player/config";
import type { RamConfig } from "./ram/config";

export type ConfigByWidget = {
	"hyprland-workspaces": HyprlandWorkspacesConfig;
	clock: ClockConfig;
	player: PlayerConfig;
	cpu: CpuConfig;
	ram: RamConfig;
	disk: DiskConfig;
	network: NetworkConfig;
};
