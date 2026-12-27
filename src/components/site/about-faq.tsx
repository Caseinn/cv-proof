import type { ReactElement, ReactNode } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface AboutFaqItem {
	question: string;
	answer: ReactNode;
}

const ABOUT_FAQ_ITEMS: readonly AboutFaqItem[] = [
	{
		question: 'What Is CV Proof?',
		answer: (
			<p>
				CV Proof is a free browser tool with two separate parts: a public page showing Dito Rifki
				Irawan&apos;s CV and an editor where you can build your own A4 CV in the same style. You can edit,
				preview, save a PDF, and back up your work without signing in.
			</p>
		),
	},
	{
		question: 'Does Editing Change the Published CV?',
		answer: (
			<p>
				No. The editor is separate from the owner&apos;s published resume. Your changes stay in your browser
				as a private draft, and the public resume changes only when the owner publishes a new version.
			</p>
		),
	},
	{
		question: 'Where Does the Data Come From?',
		answer: (
			<p>
				The public resume comes from a saved snapshot prepared by the site owner. Your draft and any photo you
				upload stay in your browser and never reach the public resume.
			</p>
		),
	},
	{
		question: 'How Often Is the Resume Updated?',
		answer: (
			<p>
				It updates only when the site owner publishes a new version. The public page shows the latest
				published snapshot, with no live sync to another service.
			</p>
		),
	},
	{
		question: 'How Is the PDF Created?',
		answer: (
			<p>
				Click Save PDF in the editor. Your browser&apos;s print window opens, and you choose Save as PDF as
				the destination. The PDF uses the same A4 pages as the preview, with selectable text and links.
			</p>
		),
	},
	{
		question: 'Where Is My Draft Stored?',
		answer: (
			<p>
				Your draft lives in this browser. The site does not store it on a server. Clearing browser data or
				switching devices removes your access, so use export in the Data tab first if you want a backup file.
			</p>
		),
	},
	{
		question: 'Can AI Agents Use CV Proof?',
		answer: (
			<p>
				Yes. No clone is needed: the optional local MCP server is published on npm as cv-proof-mcp, so run it
				directly with npx -y cv-proof-mcp or bunx cv-proof-mcp. It edits a private draft and generates the
				same A4 PDF on your machine without publishing to the public resume.
			</p>
		),
	},
	{
		question: 'Is the Resume ATS-Friendly?',
		answer: (
			<p>
				The resume uses a single-column layout with real text, working links, and standard section headings.
				Applicant tracking systems usually read that structure well, though every system is a little
				different, so familiar section headings tend to work best.
			</p>
		),
	},
];

/**
 * Frequently asked questions accordion for the About page.
 *
 * @returns Accessible expandable FAQ list.
 */
export function AboutFaq(): ReactElement {
	return (
		<Accordion type="single" collapsible className="rounded-xl border border-border bg-background/60 px-4">
			{ABOUT_FAQ_ITEMS.map((item, index) => (
				<AccordionItem key={item.question} value={`faq-${index}`} className="last:border-b-0">
					<AccordionTrigger className="py-4 text-left text-[14px] font-medium hover:no-underline">
						{item.question}
					</AccordionTrigger>
					<AccordionContent className="pb-4 text-justify text-[13px] leading-relaxed hyphens-auto text-muted-foreground">
						{item.answer}
					</AccordionContent>
				</AccordionItem>
			))}
		</Accordion>
	);
}
