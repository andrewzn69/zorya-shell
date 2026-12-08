import Hyprland from "gi://AstalHyprland";
import Gtk from "gi://Gtk?version=4.0";
import type { HyprlandWorkspacesConfig } from "@lib/types";
import type { WidgetProps } from "@widget/defineWidget";
import { type Accessor, bind, computed } from "gnim";

const hyprland = Hyprland.get_default();
const numberedWorkspace = /^\d+$/u;

interface WorkspaceRule {
	workspaceString: string;
	monitor: string;
}

interface WorkspaceState {
	focusedId: number | undefined;
	occupiedIds: Set<number>;
}

function WorkspaceButton({
	wsId,
	state,
}: {
	wsId: number;
	state: Accessor<WorkspaceState>;
}) {
	const classes = state.as(({ focusedId, occupiedIds }) => {
		const isEmpty = !occupiedIds.has(wsId);
		const isActive = focusedId === wsId;

		const classNames = ["workspace"];
		if (isActive) {
			classNames.push("active");
		}
		if (isEmpty) {
			classNames.push("empty");
		} else {
			classNames.push("occupied");
		}
		return classNames.join(" ");
	});

	return (
		<Gtk.Button
			class={classes}
			onClicked={() =>
				hyprland.message(`dispatch hl.dsp.focus({ workspace = "${wsId}" })`)
			}
		>
			<Gtk.Label label={`${wsId}`} />
		</Gtk.Button>
	);
}

export function HyprlandWorkspaces({
	monitor,
}: WidgetProps<HyprlandWorkspacesConfig>) {
	const connector = monitor.get_connector() ?? "";
	const workspaceRulesJson = hyprland.message("j/workspacerules");
	let workspaceRules: WorkspaceRule[] = [];
	try {
		workspaceRules = JSON.parse(workspaceRulesJson);
	} catch (e) {
		console.error("zorya: failed to parse workspacerules:", e);
	}

	const assignedWorkspaces = workspaceRules
		.filter((rule) => rule.monitor === connector)
		.filter((rule) => numberedWorkspace.test(rule.workspaceString))
		.map((rule) => Number.parseInt(rule.workspaceString, 10))
		.sort((a, b) => a - b);

	const workspaces = bind(hyprland, "workspaces");
	const focusedWorkspace = bind(hyprland, "focused-workspace");
	const clients = bind(hyprland, "clients");

	const state = computed(() => {
		clients();
		return {
			focusedId: focusedWorkspace()?.get_id(),
			occupiedIds: new Set(
				workspaces()
					.filter((ws) => ws.get_clients().length > 0)
					.map((ws) => ws.get_id()),
			),
		};
	});

	return (
		<Gtk.Box class="workspaces-container">
			<Gtk.Box class="workspaces" valign={Gtk.Align.CENTER}>
				{assignedWorkspaces.map((wsId) => (
					<WorkspaceButton state={state} wsId={wsId} />
				))}
			</Gtk.Box>
		</Gtk.Box>
	);
}
