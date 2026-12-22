import GLib from "gi://GLib";

const decoder = new TextDecoder();
// one warning per unreadable file across all bars
const failing = new Set<string>();

export function readProcFile(path: string): string | null {
	try {
		const [, contents] = GLib.file_get_contents(path);
		failing.delete(path);

		return decoder.decode(contents);
	} catch (e) {
		if (!(e instanceof GLib.Error)) {
			throw e;
		}

		if (!failing.has(path)) {
			console.warn(`zorya: cannot read ${path}:`, e);
		}

		failing.add(path);

		return null;
	}
}
