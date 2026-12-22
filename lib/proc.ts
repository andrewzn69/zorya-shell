import GLib from "gi://GLib";

const decoder = new TextDecoder();

export function readProcFile(path: string): string {
	const [, contents] = GLib.file_get_contents(path);

	return decoder.decode(contents);
}
