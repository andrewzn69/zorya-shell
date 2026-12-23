import type { Border, Fonts, Palette, Spacing } from "@lib/theme";

export interface PopupFonts extends Partial<Fonts> {
	sizeTitle: number;
	sizeValue: number;
	weightTitle: number;
	weightValue: number;
}

export interface PopupConfig {
	enabled: boolean;
	width: number;
	offset: number;
	colors?: Partial<Palette>;
	fonts?: PopupFonts;
	spacing?: Partial<Pick<Spacing, "padding">>;
	border?: Partial<Border>;
}
