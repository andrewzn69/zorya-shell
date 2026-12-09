import { defineWidget } from "@bar/defineWidget";
import { checks, defaults } from "./config";
import { HyprlandWorkspaces } from "./HyprlandWorkspaces";

export const hyprlandWorkspaces = defineWidget({
	component: HyprlandWorkspaces,
	defaults,
	checks,
});
