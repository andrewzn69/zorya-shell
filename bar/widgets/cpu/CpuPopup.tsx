import type { BarSlot } from "@bar/types";
import { Popup } from "@components/popup/Popup";
import type { PopupConfig } from "@components/popup/types";
import type { Accessor } from "gnim";

interface CpuPopupProps {
	barSlot: BarSlot;
	settings: PopupConfig;
	usage: Accessor<string>;
}

export function CpuPopup({ barSlot, settings, usage }: CpuPopupProps) {
	return (
		<Popup
			barSlot={barSlot}
			name="cpu"
			settings={settings}
			title="CPU"
			value={usage}
		/>
	);
}
