import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { Config } from "@lib/types";

const px = (v: number) => `${v}px`;

function sassVariables(config: Config): Record<string, string> {
	const { theme, bar, notifications } = config;
	const barColors = { ...theme.colors, ...bar.colors };
	const barFonts = { ...theme.fonts, ...bar.fonts };
	const barSpacing = { ...theme.spacing, ...bar.spacing };
	const notifColors = { ...theme.colors, ...notifications.colors };
	const notifSpacing = { ...theme.spacing, ...notifications.spacing };
	return {
		"$bar-bg": barColors.background,
		"$bar-border": barColors.border,
		"$bar-text": barColors.primary,
		"$bar-workspace-empty": barColors.muted,
		"$bar-workspace-occupied": barColors.primary,
		"$bar-font-family": `"${barFonts.family}"`,
		"$bar-font-size": px(barFonts.size),
		"$bar-margin": px(barSpacing.margin),
		"$bar-padding": px(barSpacing.padding),
		"$bar-padding-large": px(barSpacing.paddingLarge),
		"$bar-border-width": px(barSpacing.borderWidth),
		"$bar-workspace-spacing": px(barSpacing.workspaceSpacing),
		"$bar-workspace-size": px(barSpacing.workspaceSize),
		"$bar-workspace-pill-width": px(barSpacing.workspacePillWidth),
		"$notif-bg": notifColors.background,
		"$notif-border": notifColors.border,
		"$notif-fg": notifColors.text,
		"$notif-critical": notifColors.primary,
		"$notif-font-size-app": px(notifications.fonts.sizeApp),
		"$notif-font-size-summary": px(notifications.fonts.sizeSummary),
		"$notif-font-size-body": px(notifications.fonts.sizeBody),
		"$notif-margin": px(notifSpacing.margin),
		"$notif-padding": px(notifSpacing.padding),
		"$notif-border-width": px(notifSpacing.borderWidth),
		"$notif-radius": px(notifSpacing.borderRadius),
		"$notif-width": px(notifications.width),
	};
}

export function loadStyle(config: Config): string {
	const styleDir = GLib.getenv("ZORYA_STYLE_DIR") ?? GLib.get_current_dir();

	const variables = Object.entries(sassVariables(config))
		.map(([name, value]) => `${name}: ${value}`)
		.join(", ");
	const entry = `@use "styles/variables" with (${variables});\n@use "style";`;

	const { STDIN_PIPE, STDOUT_PIPE, STDERR_PIPE } = Gio.SubprocessFlags;
	const sass = Gio.Subprocess.new(
		["sass", "--stdin", `--load-path=${styleDir}`],
		STDIN_PIPE | STDOUT_PIPE | STDERR_PIPE,
	);
	const [, css, errors] = sass.communicate_utf8(entry, null);
	if (!sass.get_successful()) {
		throw new Error(`sass failed:\n${errors}`);
	}
	return css;
}
