export interface Palette {
	background: string;
	surface: string;
	border: string;
	muted: string;
	text: string;
	primary: string;
	secondary: string;
	tertiary: string;
}

export interface ThemeColors extends Palette {
	icon?: string;
}

export interface Fonts {
	family: string;
	size: number;
}

export interface Spacing {
	margin: number;
	padding: number;
}

export interface Border {
	width: number;
	radius: number;
}

export interface Theme {
	colors: ThemeColors;
	fonts: Fonts;
	spacing: Spacing;
	border: Border;
}
