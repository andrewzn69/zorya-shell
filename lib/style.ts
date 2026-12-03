import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { Config } from "@lib/types";

const px = (v: number) => `${v}px`;

function sassVariables(config: Config): Record<string, string> {
	const { theme, bar, widgets, notifications } = config;
	const barColors = { ...theme.colors, ...bar.colors };
	const widgetColors = { ...theme.colors, ...widgets["*"].colors };
	const widgetFonts = { ...theme.fonts, ...widgets["*"].fonts };
	const widgetSpacing = { ...theme.spacing, ...widgets["*"].spacing };
	const notifColors = { ...theme.colors, ...notifications.colors };
	const notifSpacing = { ...theme.spacing, ...notifications.spacing };
	return {
		"$bar-window-bg": barColors.background,
		"$bar-window-border": barColors.border,
		"$bar-window-border-width": px(bar.spacing.borderWidth),
		"$bar-window-padding": px(bar.spacing.padding),
		"$bar-bg": widgetColors.background,
		"$bar-border": widgetColors.border,
		"$bar-text": widgetColors.primary,
		"$bar-workspace-empty": widgetColors.muted,
		"$bar-workspace-occupied": widgetColors.primary,
		"$bar-font-family": `"${widgetFonts.family}"`,
		"$bar-font-size": px(widgetFonts.size),
		"$bar-margin": px(widgetSpacing.margin),
		"$bar-padding": px(widgetSpacing.padding),
		"$bar-padding-large": px(bar.spacing.paddingLarge),
		"$bar-border-width": px(widgetSpacing.borderWidth),
		"$bar-workspace-spacing": px(bar.spacing.workspaceSpacing),
		"$bar-workspace-size": px(bar.spacing.workspaceSize),
		"$bar-workspace-pill-width": px(bar.spacing.workspacePillWidth),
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
