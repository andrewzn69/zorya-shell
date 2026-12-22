import type { Border, Fonts, Palette, Spacing } from "@lib/theme";

export interface PopupConfig {
	enabled: boolean;
	width: number;
	offset: number;
	colors?: Partial<Palette>;
	fonts?: Partial<Fonts>;
	spacing?: Partial<Pick<Spacing, "padding">>;
	border?: Partial<Border>;
}
