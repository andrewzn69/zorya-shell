import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { Config } from "@lib/types";

const px = (v: number) => `${v}px`;

function generateVariables(config: Config): string {
	const t = config.theme;
	const barColors = { ...t.colors, ...config.bar.colors };
	const barFonts = { ...t.fonts, ...config.bar.fonts };
	const barSpacing = { ...t.spacing, ...config.bar.spacing };
	const n = config.notifications;
	const nColors = { ...t.colors, ...n.colors };
	const nSpacing = { ...t.spacing, ...n.spacing };
	return [
		`$bar-bg: ${barColors.background};`,
		`$bar-border: ${barColors.border};`,
		`$bar-text: ${barColors.primary};`,
		`$bar-workspace-empty: ${barColors.muted};`,
		`$bar-workspace-occupied: ${barColors.primary};`,
		`$bar-font-family: "${barFonts.family}";`,
		`$bar-font-size: ${px(barFonts.size)};`,
		`$bar-margin: ${px(barSpacing.margin)};`,
		`$bar-padding: ${px(barSpacing.padding)};`,
		`$bar-padding-large: ${px(barSpacing.paddingLarge)};`,
		`$bar-border-width: ${px(barSpacing.borderWidth)};`,
		`$bar-workspace-spacing: ${px(barSpacing.workspaceSpacing)};`,
		`$bar-workspace-size: ${px(barSpacing.workspaceSize)};`,
		`$bar-workspace-pill-width: ${px(barSpacing.workspacePillWidth)};`,
		`$notif-bg: ${nColors.background};`,
		`$notif-border: ${nColors.border};`,
		`$notif-fg: ${nColors.text};`,
		`$notif-critical: ${nColors.primary};`,
		`$notif-font-size-app: ${px(n.fonts.sizeApp)};`,
		`$notif-font-size-summary: ${px(n.fonts.sizeSummary)};`,
		`$notif-font-size-body: ${px(n.fonts.sizeBody)};`,
		`$notif-margin: ${px(nSpacing.margin)};`,
		`$notif-padding: ${px(nSpacing.padding)};`,
		`$notif-border-width: ${px(nSpacing.borderWidth)};`,
		`$notif-radius: ${px(nSpacing.borderRadius)};`,
		`$notif-width: ${px(n.width)};`,
	].join("\n");
}

export function loadStyle(config: Config): string {
	const styleDir = GLib.getenv("ZORYA_STYLE_DIR") ?? GLib.get_current_dir();

	const entry = `${generateVariables(config)}\n@import "style";`;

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
