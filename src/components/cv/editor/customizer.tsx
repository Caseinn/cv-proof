import type { ReactElement } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { CvCustomizerTab, UseCvDocumentResult } from '@/types/cv';
import { CvContentPanel } from '@/components/cv/editor/content-panel';
import { CvDataPanel } from '@/components/cv/editor/data-panel';
import { CvDesignPanel } from '@/components/cv/editor/design-panel';
import { CvSectionsPanel } from '@/components/cv/editor/sections-panel';
import { isSafeImageSource } from '@/lib/cv/links';

/**
 * Props for the customizer sidebar.
 */
export interface CvCustomizerProps {
	/** Document store state and actions. */
	cv: UseCvDocumentResult;
	/** Active customizer tab. */
	activeTab: CvCustomizerTab;
	/** Updates the active customizer tab. */
	onTabChange(tab: CvCustomizerTab): void;
}

function isCustomizerTab(value: string): value is CvCustomizerTab {
	return value === 'content' || value === 'sections' || value === 'design' || value === 'data';
}

/**
 * Tabbed customizer sidebar with content, sections, design, and data panels.
 *
 * @param props - Document store controller and active tab state.
 * @returns Customizer aside element.
 */
export function CvCustomizer({ cv, activeTab, onTabChange }: CvCustomizerProps): ReactElement {
	const { document } = cv;
	const hasPhoto =
		isSafeImageSource(document.data.header.photo) && document.data.header.photo.trim().length > 0;

	const handleTabChange = (value: string): void => {
		if (isCustomizerTab(value)) {
			onTabChange(value);
		}
	};

	return (
		<aside
			id="customizer"
			className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card group-data-[resizing=true]:pointer-events-none lg:scroll-mt-0 print:hidden"
			aria-label="Customize Resume"
		>
			<Tabs value={activeTab} onValueChange={handleTabChange} className="flex min-h-0 flex-1 flex-col gap-0">
				<div className="shrink-0 border-b border-border bg-card px-4 pt-2 pb-2" data-tour="customizer-tabs">
					<TabsList variant="line" className="w-full">
						<TabsTrigger value="content" className="flex-1" data-tour="tab-content">
							Content
						</TabsTrigger>
						<TabsTrigger value="sections" className="flex-1" data-tour="tab-sections">
							Sections
						</TabsTrigger>
						<TabsTrigger value="design" className="flex-1" data-tour="tab-design">
							Design
						</TabsTrigger>
						<TabsTrigger value="data" className="flex-1" data-tour="tab-data">
							Data
						</TabsTrigger>
					</TabsList>
				</div>
				<TabsContent value="content" className="min-h-0 min-w-0 overflow-y-auto p-4">
					<CvContentPanel data={document.data} config={document.config} actions={cv} />
				</TabsContent>
				<TabsContent value="sections" className="min-h-0 min-w-0 overflow-y-auto p-4">
					<CvSectionsPanel data={document.data} config={document.config} actions={cv} />
				</TabsContent>
				<TabsContent value="design" className="min-h-0 min-w-0 overflow-y-auto p-4">
					<CvDesignPanel config={document.config} hasPhoto={hasPhoto} actions={cv} />
				</TabsContent>
				<TabsContent value="data" className="min-h-0 min-w-0 overflow-y-auto p-4">
					<CvDataPanel
						document={document}
						hydrated={cv.hydrated}
						storageError={cv.storageError}
						actions={cv}
					/>
				</TabsContent>
			</Tabs>
		</aside>
	);
}
