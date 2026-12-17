import GLib from "gi://GLib";
import Pango from "gi://Pango";

// spec lets servers filter out tags they can't show
const IMAGE = /<img\b[^>]*>/gu;
const STRAY_AMP = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);)/gu;
// tags outside spec's text and link tags show as text
const STRAY_LT = /<(?!\/?[biu]>|a\s+href=(?:"[^"<]*"|'[^'<]*')\s*>|\/a>)/gu;
const LINK_OPEN = /<a\s+href=(?:"[^"<]*"|'[^'<]*')\s*>/gu;
const LINK_CLOSE = /<\/a>/gu;

// pango has no link tag, GtkLabel adds links on top of it
function parses(markup: string) {
	const spans = markup
		.replace(LINK_OPEN, "<span>")
		.replace(LINK_CLOSE, "</span>");

	try {
		Pango.parse_markup(spans, -1, "\0");

		return true;
	} catch {
		return false;
	}
}

export function bodyMarkup(body: string) {
	const text = body.replace(IMAGE, "");
	const markup = text.replace(STRAY_AMP, "&amp;").replace(STRAY_LT, "&lt;");

	if (parses(markup)) {
		return markup;
	}

	return GLib.markup_escape_text(text, -1);
}
