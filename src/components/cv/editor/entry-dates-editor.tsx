import { useEffect, useId, useRef, useState, type ReactElement } from 'react';
import type { CvEntry, StoredDateParts } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
	MONTH_OPTIONS,
	composeStoredDate,
	formatDateRange,
	formatEntryPeriod,
	hasStructuredDates,
	isStoredDate,
	parsePeriodText,
	splitStoredDate,
} from '@/lib/cv/dates';
import { cn } from '@/lib/utils';

type DateEditorMode = 'range' | 'custom';
type DateEditorKind = 'range' | 'certification';

const MONTH_NONE = 'none';
const EMPTY_PARTS: StoredDateParts = { month: '', year: '' };

/**
 * Props for the structured date editor inside an entry card.
 */
export interface CvEntryDatesEditorProps {
	/** Entry date fields and manual fallback text. */
	entry: CvEntry;
	/** Range mode adds a Present switch and swaps certification labels. */
	kind: DateEditorKind;
	/** Title shown above the date controls. */
	label: string;
	/** Applies a partial entry update. */
	onChange(patch: Partial<CvEntry>): void;
	/** Extra classes for the field wrapper. */
	className?: string;
}

interface DatePairProps {
	label: string;
	parts: StoredDateParts;
	onMonthChange(month: string): void;
	onYearChange(year: string): void;
	onYearBlur(): void;
}

function DatePair({ label, parts, onMonthChange, onYearChange, onYearBlur }: DatePairProps): ReactElement {
	return (
		<div className="max-w-[240px] min-w-[150px] flex-1">
			<span className="mb-1 block text-[11px] leading-none text-muted-foreground max-lg:text-xs">
				{label}
			</span>
			<div className="flex gap-1.5">
				<Select
					value={parts.month || MONTH_NONE}
					onValueChange={(value) => onMonthChange(value === MONTH_NONE ? '' : value)}
				>
					<SelectTrigger aria-label={`${label} Month`} className="min-w-0 flex-1 lg:text-[13px]">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value={MONTH_NONE}>Month</SelectItem>
						{MONTH_OPTIONS.map((option) => (
							<SelectItem key={option.value} value={option.value}>
								{option.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<Input
					value={parts.year}
					placeholder="YYYY"
					inputMode="numeric"
					maxLength={4}
					autoComplete="off"
					onChange={(event) => onYearChange(event.target.value.replace(/\D/g, '').slice(0, 4))}
					onBlur={onYearBlur}
					aria-label={`${label} Year`}
					className="w-[68px] px-2 tabular-nums max-lg:w-[76px] lg:text-[13px]"
				/>
			</div>
		</div>
	);
}

function getInitialMode(entry: CvEntry): DateEditorMode {
	return !hasStructuredDates(entry) && entry.period.trim().length > 0 ? 'custom' : 'range';
}

/**
 * Structured date range editor with ongoing and certification variants.
 *
 * @param props - Entry date state and change handler.
 * @returns Date controls with a live sheet preview and custom-date fallback.
 */
export function CvEntryDatesEditor({
	entry,
	kind,
	label,
	onChange,
	className,
}: CvEntryDatesEditorProps): ReactElement {
	const idPrefix = useId();
	const [mode, setMode] = useState<DateEditorMode>(() => getInitialMode(entry));
	const [startParts, setStartParts] = useState<StoredDateParts>(() => splitStoredDate(entry.startDate));
	const [endParts, setEndParts] = useState<StoredDateParts>(() => splitStoredDate(entry.endDate));
	const committedRef = useRef({
		startDate: entry.startDate,
		endDate: entry.endDate,
		isPresent: entry.isPresent,
		period: entry.period,
	});

	useEffect(() => {
		const previous = committedRef.current;
		if (
			previous.startDate === entry.startDate &&
			previous.endDate === entry.endDate &&
			previous.isPresent === entry.isPresent &&
			previous.period === entry.period
		) {
			return;
		}
		setStartParts(splitStoredDate(entry.startDate));
		setEndParts(splitStoredDate(entry.endDate));
		setMode(getInitialMode(entry));
		committedRef.current = {
			startDate: entry.startDate,
			endDate: entry.endDate,
			isPresent: entry.isPresent,
			period: entry.period,
		};
	}, [entry]);

	const commitDates = (patch: Partial<CvEntry>): void => {
		committedRef.current = {
			startDate: patch.startDate ?? entry.startDate,
			endDate: patch.endDate ?? entry.endDate,
			isPresent: patch.isPresent ?? entry.isPresent,
			period: patch.period ?? entry.period,
		};
		onChange(patch);
	};

	const commitStartParts = (parts: StoredDateParts): void => {
		const startDate = composeStoredDate(parts.month, parts.year);
		const nextPresent = kind === 'range' ? entry.isPresent : false;
		commitDates({
			startDate,
			isPresent: nextPresent,
			period: formatDateRange(startDate, entry.endDate, nextPresent),
		});
	};

	const commitEndParts = (parts: StoredDateParts): void => {
		const endDate = composeStoredDate(parts.month, parts.year);
		const nextPresent = kind === 'range' ? entry.isPresent : false;
		commitDates({
			endDate,
			isPresent: nextPresent,
			period: formatDateRange(entry.startDate, endDate, nextPresent),
		});
	};

	const isPartialYear = (year: string): boolean => year.length > 0 && year.length < 4;

	const handleStartMonth = (month: string): void => {
		const next = { ...startParts, month };
		setStartParts(next);
		if (!isPartialYear(next.year)) {
			commitStartParts(next);
		}
	};

	const handleStartYear = (year: string): void => {
		const next = { ...startParts, year };
		setStartParts(next);
		if (!isPartialYear(year)) {
			commitStartParts(next);
		}
	};

	const handleStartYearBlur = (): void => {
		if (isPartialYear(startParts.year)) {
			setStartParts(splitStoredDate(entry.startDate));
		}
	};

	const handleEndMonth = (month: string): void => {
		const next = { ...endParts, month };
		setEndParts(next);
		if (!isPartialYear(next.year)) {
			commitEndParts(next);
		}
	};

	const handleEndYear = (year: string): void => {
		const next = { ...endParts, year };
		setEndParts(next);
		if (!isPartialYear(year)) {
			commitEndParts(next);
		}
	};

	const handleEndYearBlur = (): void => {
		if (isPartialYear(endParts.year)) {
			setEndParts(splitStoredDate(entry.endDate));
		}
	};

	const handlePresent = (checked: boolean): void => {
		commitDates({
			isPresent: checked,
			period: formatDateRange(entry.startDate, entry.endDate, checked),
		});
	};

	const showCustom = (): void => {
		setMode('custom');
		commitDates({
			startDate: '',
			endDate: '',
			isPresent: false,
			period: formatEntryPeriod(entry),
		});
	};

	const showRange = (): void => {
		const parsed = parsePeriodText(entry.period);
		if (!parsed) {
			setStartParts(EMPTY_PARTS);
			setEndParts(EMPTY_PARTS);
			setMode('range');
			commitDates({ startDate: '', endDate: '', isPresent: false, period: '' });
			return;
		}
		const isPresent = kind === 'range' ? parsed.isPresent : false;
		setStartParts(splitStoredDate(parsed.startDate));
		setEndParts(splitStoredDate(parsed.endDate));
		setMode('range');
		commitDates({
			startDate: parsed.startDate,
			endDate: parsed.endDate,
			isPresent,
			period: formatDateRange(parsed.startDate, parsed.endDate, isPresent),
		});
	};

	const handleCustomPeriod = (period: string): void => {
		commitDates({ startDate: '', endDate: '', isPresent: false, period });
	};

	const invalidOrder =
		!entry.isPresent &&
		isStoredDate(entry.startDate) &&
		isStoredDate(entry.endDate) &&
		entry.endDate < entry.startDate;
	const shownPeriod = mode === 'range' ? formatEntryPeriod(entry) : '';
	const startLabel = kind === 'certification' ? 'Issued' : 'Start';
	const endLabel = kind === 'certification' ? 'Valid Until' : 'End';

	return (
		<div className={cn('space-y-1.5', className)}>
			<div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
				<span className="text-[13px] font-medium max-lg:text-sm">{label}</span>
				<Button
					type="button"
					variant="ghost"
					size="xs"
					className="text-muted-foreground lg:h-5 lg:px-1.5 lg:text-[11px]"
					onClick={mode === 'range' ? showCustom : showRange}
				>
					{mode === 'range' ? 'Enter Custom Date' : 'Use Date Range'}
				</Button>
			</div>
			{mode === 'range' ? (
				<>
					<div className="flex flex-wrap items-end gap-x-4 gap-y-2.5">
						<DatePair
							label={startLabel}
							parts={startParts}
							onMonthChange={handleStartMonth}
							onYearChange={handleStartYear}
							onYearBlur={handleStartYearBlur}
						/>
						{kind === 'certification' || !entry.isPresent ? (
							<DatePair
								label={endLabel}
								parts={endParts}
								onMonthChange={handleEndMonth}
								onYearChange={handleEndYear}
								onYearBlur={handleEndYearBlur}
							/>
						) : null}
						{kind === 'range' ? (
							<div className="flex h-10 items-center gap-2 lg:h-8">
								<Switch
									id={`${idPrefix}-present`}
									checked={entry.isPresent}
									onCheckedChange={handlePresent}
									aria-label="Present"
								/>
								<Label htmlFor={`${idPrefix}-present`} className="text-[12px] font-medium max-lg:text-[13px]">
									Present
								</Label>
							</div>
						) : null}
					</div>
					{invalidOrder ? (
						<p className="text-xs text-destructive max-lg:text-[13px]" role="alert">
							{kind === 'certification'
								? 'Valid Until Cannot Be Before Issued Date.'
								: 'End Date Cannot Be Before Start Date.'}
						</p>
					) : null}
					{shownPeriod ? (
						<p className="text-xs text-muted-foreground max-lg:text-[13px]">
							Shown As: <span className="font-medium text-foreground">{shownPeriod}</span>
						</p>
					) : null}
				</>
			) : (
				<>
					<Input
						id={`${idPrefix}-custom`}
						value={entry.period}
						placeholder="e.g. Aug 2026 – Present"
						onChange={(event) => handleCustomPeriod(event.target.value)}
						aria-label={label}
						className="lg:text-[13px]"
					/>
					<p className="text-xs leading-relaxed text-muted-foreground max-lg:text-[13px]">
						Free text for dates the range picker can’t represent.
					</p>
				</>
			)}
		</div>
	);
}
