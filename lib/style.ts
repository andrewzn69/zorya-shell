import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { Registry } from "@bar/widgets/registry";
import type { Config } from "@lib/config";
import { isDuration, parseDuration } from "@lib/units";

// sass reads text as a color only while it's unquoted
const COLOR_TABLE = "colors";

// css strings can't hold these raw, hex escapes end at their space
const ESCAPES: Record<string, string> = {
	'"': '\\"',
	"\\": "\\\\",
	"\n": "\\a ",
	"\r": "\\d ",
	"\f": "\\c ",
	"#": "\\#",
};

const ESCAPED = /["\\\n\r\f#]/gu;

// toml dates are objects too but convert as text
function isTable(value: unknown): value is Record<string, unknown> {
	return (
		typeof value === "object" &&
		value !== null &&
		!Array.isArray(value) &&
		!(value instanceof Date)
	);
}

function quote(text: string): string {
	return `"${text.replace(ESCAPED, (char) => ESCAPES[char])}"`;
}

function tableToSass(
	table: Record<string, unknown>,
	isColorTable = false,
): string {
	const pairs = Object.entries(table).map(
		([key, value]) => `${quote(key)}: ${toSass(value, key, isColorTable)}`,
	);

	return `(${pairs.join(", ")})`;
}

// key tells a colors table apart from other tables
function toSass(value: unknown, key: string, isColor: boolean): string {
	if (isTable(value)) {
		return tableToSass(value, key === COLOR_TABLE);
	}

	if (Array.isArray(value)) {
		const items = value.map((item) => toSass(item, key, isColor));
		return `[${items.join(", ")}]`;
	}

	if (typeof value === "number" || typeof value === "boolean") {
		return String(value);
	}

	// css durations take only s and ms
	if (isDuration(value)) {
		return `${parseDuration(value)}ms`;
	}

	const text = String(value);
	if (isColor) {
		return text;
	}

	return quote(text);
}

export function loadStyle(config: Config, registry: Registry): string {
	const styleDir = GLib.getenv("ZORYA_STYLE_DIR") ?? GLib.get_current_dir();

	const widgetUses = Object.keys(registry).map(
		(name) => `@use "bar/widgets/${name}/${name}";`,
	);
	const entry = [
		`@use "lib/variables" with ($config: ${tableToSass({ ...config })});`,
		`@use "style";`,
		...widgetUses,
	].join("\n");

	const { STDIN_PIPE, STDOUT_PIPE, STDERR_PIPE } = Gio.SubprocessFlags;
	const sass = Gio.Subprocess.new(
		["sass", "--stdin", `--load-path=${styleDir}`],
		STDIN_PIPE | STDOUT_PIPE | STDERR_PIPE,
	);
	const [, css, errors] = sass.communicate_utf8(entry, null);
	if (!sass.get_successful()) {
		throw new Error(`sass failed:\n${errors}`);
	}
	if (css === null) {
		throw new Error("sass stdout isn't piped");
	}
	return css;
}
