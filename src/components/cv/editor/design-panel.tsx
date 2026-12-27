import { useId, type ReactElement } from 'react';
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { CvConfig, CvDocumentActions, FontKey } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { CvPanelGroup } from '@/components/cv/editor/panel-group';
import { CvPanelIntro } from '@/components/cv/editor/panel-intro';
import { FONT_OPTIONS, LINK_COLOR_PRESETS, normalizeHexColor } from '@/lib/cv/design';
import { cn } from '@/lib/utils';

/**
 * Props for the design customizer tab.
 */
export interface CvDesignPanelProps {
	/** Current design configuration. */
	config: CvConfig;
	/** Whether the current draft has a usable photo. */
	hasPhoto: boolean;
	/** Document mutation actions. */
	actions: CvDocumentActions;
}

function ToggleRow({
	id,
	label,
	description,
	checked,
	disabled = false,
	onCheckedChange,
}: {
	id: string;
	label: string;
	description: string;
	checked: boolean;
	disabled?: boolean;
	onCheckedChange(checked: boolean): void;
}): ReactElement {
	return (
		<div
			className={cn(
				'flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3 py-2.5',
				disabled && 'opacity-60',
			)}
		>
			<div className="min-w-0">
				<Label htmlFor={id} className="text-[13px] max-lg:text-sm">
					{label}
				</Label>
				<p className="mt-0.5 text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">
					{description}
				</p>
			</div>
			<Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
		</div>
	);
}

/**
 * Design tab for typography, color, A4 margins, and output options.
 *
 * @param props - Current config and mutation actions.
 * @returns Design settings panel.
 */
export function CvDesignPanel({ config, hasPhoto, actions }: CvDesignPanelProps): ReactElement {
	const idPrefix = useId();
	const linkColor = normalizeHexColor(config.linkColor);
	const fontLabel = `${Number(config.fontSize.toFixed(2))} pt`;
	const lineHeightLabel = config.lineHeight.toFixed(2);
	const marginXLabel = `${config.marginX.toFixed(2)} in`;
	const marginYLabel = `${config.marginY.toFixed(2)} in`;

	return (
		<div className="space-y-5">
			<CvPanelIntro
				title="Design"
				description="Adjust type, text flow, links, and A4 margins. Changes update the preview instantly."
			/>
			<CvPanelGroup title="Typography">
				<div className="space-y-1.5">
					<Label htmlFor={`${idPrefix}-font`}>Font Family</Label>
					<Select
						value={config.fontKey}
						onValueChange={(value) => actions.updateConfig({ fontKey: value as FontKey })}
					>
						<SelectTrigger id={`${idPrefix}-font`} className="w-full">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{FONT_OPTIONS.map((option) => (
								<SelectItem key={option.key} value={option.key}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
				<div className="space-y-2">
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-medium">Base Font Size</span>
						<span className="font-mono text-[11px] text-muted-foreground tabular-nums">{fontLabel}</span>
					</div>
					<Slider
						value={[config.fontSize]}
						min={9}
						max={12}
						step={0.25}
						onValueChange={(values) => {
							const [value] = values;
							if (typeof value === 'number') {
								actions.updateConfig({ fontSize: value });
							}
						}}
						aria-label="Base Font Size"
					/>
				</div>
				<div className="space-y-2">
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-medium">Line Height</span>
						<span className="font-mono text-[11px] text-muted-foreground tabular-nums">
							{lineHeightLabel}
						</span>
					</div>
					<Slider
						value={[config.lineHeight]}
						min={1.05}
						max={1.5}
						step={0.05}
						onValueChange={(values) => {
							const [value] = values;
							if (typeof value === 'number') {
								actions.updateConfig({ lineHeight: value });
							}
						}}
						aria-label="Line Height"
					/>
				</div>
			</CvPanelGroup>

			<CvPanelGroup title="Text Flow">
				<div className="space-y-2">
					<ToggleRow
						id={`${idPrefix}-uppercase`}
						label="Uppercase Headings"
						description="Set section titles in capitals, like the template."
						checked={config.uppercaseHeadings}
						onCheckedChange={(checked) => actions.updateConfig({ uppercaseHeadings: checked })}
					/>
					<ToggleRow
						id={`${idPrefix}-justify`}
						label="Justify Body Text"
						description="Align summary, intros, and bullets on both edges."
						checked={config.justifyText}
						onCheckedChange={(checked) => actions.updateConfig({ justifyText: checked })}
					/>
					<ToggleRow
						id={`${idPrefix}-photo`}
						label="Show Photo"
						description={
							hasPhoto
								? 'Keep the portrait column beside the header text.'
								: 'Upload a photo in Content to use this option.'
						}
						checked={hasPhoto && config.showPhoto}
						disabled={!hasPhoto}
						onCheckedChange={(checked) => actions.updateConfig({ showPhoto: checked })}
					/>
				</div>
			</CvPanelGroup>

			<CvPanelGroup title="Links">
				<div className="flex items-center gap-3">
					<Input
						type="color"
						value={linkColor}
						onChange={(event) =>
							actions.updateConfig({
								linkColor: normalizeHexColor(event.target.value, linkColor),
							})
						}
						className="h-8 w-10 cursor-pointer rounded-lg border-input bg-transparent p-1"
						aria-label="Custom Link Color"
					/>
					<span className="font-mono text-[11px] tracking-wide text-muted-foreground">{linkColor}</span>
				</div>
				<div className="flex flex-wrap items-center gap-2" role="group" aria-label="Link Color Presets">
					{LINK_COLOR_PRESETS.map((color) => {
						const active = linkColor === color;
						return (
							<Button
								key={color}
								type="button"
								variant="ghost"
								size="icon-xs"
								onClick={() => actions.updateConfig({ linkColor: color })}
								aria-label={`Use Link Color ${color}`}
								aria-pressed={active}
								title={color}
								className={cn(
									'size-6 rounded-full border-2 border-card p-0 shadow-[0_0_0_1px_var(--border)] transition-transform hover:scale-110 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-lg:size-8',
									active && 'ring-2 ring-foreground ring-offset-2 ring-offset-card',
								)}
								style={{ backgroundColor: color }}
							/>
						);
					})}
				</div>
			</CvPanelGroup>

			<CvPanelGroup
				title="A4 Page"
				description="Preview and PDF output always use A4 (210 × 297 mm). Adjust the margins below."
			>
				<div className="space-y-2">
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-medium">Side Margins</span>
						<span className="font-mono text-[11px] text-muted-foreground tabular-nums">{marginXLabel}</span>
					</div>
					<Slider
						value={[config.marginX]}
						min={0.4}
						max={1.2}
						step={0.05}
						onValueChange={(values) => {
							const [value] = values;
							if (typeof value === 'number') {
								actions.updateConfig({ marginX: value });
							}
						}}
						aria-label="Side Margins"
					/>
				</div>
				<div className="space-y-2">
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-medium">Top and Bottom Margins</span>
						<span className="font-mono text-[11px] text-muted-foreground tabular-nums">{marginYLabel}</span>
					</div>
					<Slider
						value={[config.marginY]}
						min={0.4}
						max={1.2}
						step={0.05}
						onValueChange={(values) => {
							const [value] = values;
							if (typeof value === 'number') {
								actions.updateConfig({ marginY: value });
							}
						}}
						aria-label="Top and Bottom Margins"
					/>
				</div>
			</CvPanelGroup>

			<Button variant="outline" size="sm" className="w-full" onClick={actions.resetDesign}>
				<ArrowCounterClockwiseIcon size={14} />
				Reset Design
			</Button>
		</div>
	);
}
