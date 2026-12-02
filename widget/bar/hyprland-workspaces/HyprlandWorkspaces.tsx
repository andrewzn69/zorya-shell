import Hyprland from "gi://AstalHyprland";
import Gtk from "gi://Gtk?version=4.0";
import { createState } from "gnim";

const hyprland = Hyprland.get_default();

interface WorkspaceRule {
	workspaceString: string;
	monitor: string;
}

function WorkspaceButton({ wsId }: { wsId: number }) {
	const [classes, setClasses] = createState("");

	const updateClasses = () => {
		const workspaces = hyprland.get_workspaces();
		const focused = hyprland.get_focused_workspace();
		const existingWs = workspaces.find(
			(w: Hyprland.Workspace) => w.get_id() === wsId,
		);
		const isEmpty = !existingWs || existingWs.get_clients().length === 0;
		const isActive = focused?.get_id() === wsId;

		const classNames = ["workspace"];
		if (isActive) {
			classNames.push("active");
		}
		if (isEmpty) {
			classNames.push("empty");
		} else {
			classNames.push("occupied");
		}
		setClasses(classNames.join(" "));
	};

	updateClasses();
	hyprland.connect("notify::workspaces", updateClasses);
	hyprland.connect("notify::focused-workspace", updateClasses);
	hyprland.connect("notify::clients", updateClasses);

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
	monitorConnector,
}: {
	monitorConnector: string;
}) {
	const workspaceRulesJson = hyprland.message("j/workspacerules");
	let workspaceRules: WorkspaceRule[] = [];
	try {
		workspaceRules = JSON.parse(workspaceRulesJson);
	} catch (e) {
		console.error("zorya: failed to parse workspacerules:", e);
	}

	const assignedWorkspaces = workspaceRules
		.filter((rule) => rule.monitor === monitorConnector)
		.map((rule) => Number.parseInt(rule.workspaceString, 10))
		.sort((a, b) => a - b);

	return (
		<Gtk.Box class="workspaces-container">
			<Gtk.Box class="workspaces" spacing={8}>
				{assignedWorkspaces.map((wsId) => (
					<WorkspaceButton wsId={wsId} />
				))}
			</Gtk.Box>
		</Gtk.Box>
	);
}
