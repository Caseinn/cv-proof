import { useId, useRef, useState, type ChangeEvent, type ReactElement } from 'react';
import { ImageIcon, TrashIcon, UploadSimpleIcon } from '@phosphor-icons/react';
import type { CvHeader } from '@/types/cv';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CvTextField } from '@/components/cv/editor/field';
import { readPhotoFile } from '@/lib/cv/image';
import { isSafeImageSource } from '@/lib/cv/links';

/**
 * Props for the header editor section.
 */
export interface CvHeaderEditorProps {
	/** Current header content. */
	header: CvHeader;
	/** Applies a partial header update. */
	onChange(patch: Partial<CvHeader>): void;
}

/**
 * Editor for name, contact details, summary, and photo.
 *
 * @param props - Header values and change handler.
 * @returns Header editing controls.
 */
export function CvHeaderEditor({ header, onChange }: CvHeaderEditorProps): ReactElement {
	const idPrefix = useId();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [uploading, setUploading] = useState(false);
	const [uploadError, setUploadError] = useState<string | null>(null);
	const photoSrc = isSafeImageSource(header.photo) ? header.photo.trim() : '';
	const hasPhoto = photoSrc.length > 0;

	const handleFileChange = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) {
			return;
		}
		setUploadError(null);
		setUploading(true);
		try {
			const dataUrl = await readPhotoFile(file);
			onChange({ photo: dataUrl });
		} catch (error) {
			setUploadError(error instanceof Error ? error.message : 'That photo couldn’t be read.');
		} finally {
			setUploading(false);
		}
	};

	return (
		<div className="space-y-3.5">
			<div className="flex items-center gap-3 max-lg:grid max-lg:grid-cols-[auto_minmax(0,1fr)] max-lg:items-start max-lg:gap-x-3 max-lg:gap-y-2">
				<div className="grid h-[72px] w-12 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-muted max-lg:h-[84px] max-lg:w-14">
					{hasPhoto ? (
						<img src={photoSrc} alt="" className="h-full w-full object-cover" decoding="async" />
					) : (
						<ImageIcon size={18} className="text-muted-foreground" aria-hidden="true" />
					)}
				</div>
				<div className="min-w-0 space-y-1.5 max-lg:contents">
					<div className="flex flex-wrap items-center gap-2 max-lg:flex-col max-lg:items-stretch">
						<Button
							variant="outline"
							size="sm"
							className="max-lg:w-full max-lg:justify-center"
							onClick={() => fileInputRef.current?.click()}
							disabled={uploading}
						>
							<UploadSimpleIcon size={14} />
							{uploading ? 'Processing…' : hasPhoto ? 'Replace Photo' : 'Upload Photo'}
						</Button>
						{hasPhoto ? (
							<Button
								variant="ghost"
								size="sm"
								className="max-lg:w-full max-lg:justify-center"
								onClick={() => onChange({ photo: '' })}
								disabled={uploading}
							>
								<TrashIcon size={14} />
								Remove
							</Button>
						) : null}
					</div>
					<p className="text-xs leading-relaxed text-muted-foreground max-lg:col-span-2 max-lg:text-[13px]">
						JPG, PNG, or WebP. Resized automatically to a 2:3 crop.
					</p>
				</div>
				<Input
					ref={fileInputRef}
					type="file"
					accept="image/png,image/jpeg,image/webp"
					className="hidden"
					onChange={handleFileChange}
				/>
			</div>
			{uploadError ? (
				<p className="text-xs text-destructive" role="alert">
					{uploadError}
				</p>
			) : null}
			<CvTextField
				id={`${idPrefix}-name`}
				label="Full Name"
				value={header.name}
				placeholder="Your Name"
				onChange={(name) => onChange({ name })}
			/>
			<CvTextField
				id={`${idPrefix}-email`}
				label="Email"
				value={header.email}
				placeholder="you@example.com"
				onChange={(email) => onChange({ email })}
			/>
			<div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
				<CvTextField
					id={`${idPrefix}-linkedin`}
					label="LinkedIn"
					value={header.linkedin}
					placeholder="linkedin.com/in/name"
					onChange={(linkedin) => onChange({ linkedin })}
				/>
				<CvTextField
					id={`${idPrefix}-website`}
					label="Website"
					value={header.website}
					placeholder="yourname.com"
					onChange={(website) => onChange({ website })}
				/>
			</div>
			<CvTextField
				id={`${idPrefix}-summary`}
				label="Summary"
				value={header.summary}
				placeholder="Two or three sentences about your background and focus."
				onChange={(summary) => onChange({ summary })}
				multiline
				hint="Keep it to 2–3 sentences. Inline links use [text](url) syntax."
				inputClassName="min-h-28 text-[13px] leading-relaxed max-lg:text-base"
			/>
		</div>
	);
}
