import { defineWidget } from "@widget/defineWidget";
import { defaults } from "./config";
import { HyprlandWorkspaces } from "./HyprlandWorkspaces";

export const hyprlandWorkspaces = defineWidget({
	component: HyprlandWorkspaces,
	defaults,
});
