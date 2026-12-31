import type { CvConfig, CvData, CvDocument, CvEntry, CvEntrySectionId, SkillRow } from '@/types/cv';
import { DEFAULT_SECTION_ORDER, DEFAULT_SECTION_TITLES } from '@/lib/cv/sections';

const education: CvEntry[] = [
	{
		id: 'edu-itera',
		organization: 'Institut Teknologi Sumatera',
		location: 'Lampung, Indonesia',
		startDate: '2022-08',
		endDate: '2026-07',
		isPresent: false,
		period: 'Aug 2022 – Jul 2026',
		role: 'Bachelor of Informatics Engineering',
		gpa: '3.49/4.00',
		intro: '',
		bullets: [
			'Bachelor’s Thesis: [English Premier League Match Outcome Prediction Based on Performance Statistics and Elo Rating Using TabPFN-2.5](https://repository.itera.ac.id/depan/submission/SB2606190077).',
		],
		url: '',
	},
];

const experience: CvEntry[] = [
	{
		id: 'exp-bsi',
		organization: 'Bank Syariah Indonesia',
		location: 'Jakarta, Indonesia',
		startDate: '2026-08',
		endDate: '',
		isPresent: true,
		period: 'Aug 2026 – Present',
		role: 'Junior IT Intern',
		gpa: '',
		intro: 'IT Security Business Partner (ITSBP) Team, Security Advisory Department, CISO Group.',
		bullets: [
			'Learned how BSI runs security consulting for new and existing applications against its Information Security PTO requirements, including work on production issues.',
			'Studied the Proof of Concept (POC) process for security solutions, from planning and vendor coordination to technical testing and evaluation.',
			'Observed IT coordination across internal CSO teams, business and non-business groups, and external principals and partners.',
			'Built a LangChain-based assistant, with a Next.js interface and FastAPI backend, so staff can look up IT security knowledge and check application requirements without going through ITSBP each time.',
			'Built an ITSBP operational dashboard with Next.js, Drizzle, and PostgreSQL to centralize team data and speed up reporting and daily coordination.',
		],
		url: '',
	},
	{
		id: 'exp-pln',
		organization: 'PT. PLN (Persero) UPT Tanjung Karang',
		location: 'Lampung, Indonesia',
		startDate: '2025-06',
		endDate: '2025-07',
		isPresent: false,
		period: 'Jun 2025 – Jul 2025',
		role: 'Full Stack Developer Intern',
		gpa: '',
		intro: '',
		bullets: [
			'Replaced manual clipping and editing of TV broadcasts with a Python and PyTesseract OCR tool that scans 24-hour broadcasts for PLN running-text ads and cuts the matching segments. Archiving that took 3 to 5 days now finishes the same day, about 80% faster.',
			'Built a financial dashboard with Next.js, Prisma, and Supabase that turns internal financial data into interactive charts for internal monitoring.',
		],
		url: '',
	},
	{
		id: 'exp-itera',
		organization: 'Institut Teknologi Sumatera',
		location: 'Lampung, Indonesia',
		startDate: '2024-08',
		endDate: '2026-06',
		isPresent: false,
		period: 'Aug 2024 – Jun 2026',
		role: 'Teaching Assistant',
		gpa: '',
		intro: 'Teaching assistant team for the Informatics Engineering program at Institut Teknologi Sumatera.',
		bullets: [
			'Guided undergraduate lab sessions and graded assignments across six computer science courses.',
			'Courses: Pengantar Komputer dan Software 1, Algoritma Pemrograman, Algoritma dan Struktur Data, Inteligensi Buatan, Pemrograman Berorientasi Objek, Sistem Operasi.',
		],
		url: '',
	},
];

const organizations: CvEntry[] = [
	{
		id: 'org-himatif',
		organization: 'Himpunan Mahasiswa Informatika ITERA',
		location: '',
		startDate: '2024-05',
		endDate: '2026-06',
		isPresent: false,
		period: 'May 2024 – Jun 2026',
		role: 'Creative Design Staff',
		gpa: '',
		intro: '',
		bullets: [
			'Mentored junior staff and ran knowledge-sharing sessions so the creative team’s output stayed consistent across projects.',
			'Coordinated project workflows and task assignments for departmental initiatives.',
		],
		url: '',
	},
	{
		id: 'org-pemira',
		organization: 'PEMIRA KM ITERA 2024',
		location: '',
		startDate: '2024-10',
		endDate: '2024-11',
		isPresent: false,
		period: 'Oct 2024 – Nov 2024',
		role: 'Data Center Staff',
		gpa: '',
		intro: '',
		bullets: [
			'Managed election data in Google Drive, Sheets, and Docs with cross-functional teams so records stayed accurate and accessible during voting.',
		],
		url: '',
	},
	{
		id: 'org-pplk',
		organization: 'PPLK ITERA 2024',
		location: '',
		startDate: '2024-06',
		endDate: '2024-08',
		isPresent: false,
		period: 'Jun 2024 – Aug 2024',
		role: 'Backend Staff',
		gpa: '',
		intro: '',
		bullets: [
			'Built the “Relasi dan Jaringan” feature end to end in Laravel, including backend logic, RESTful APIs, and database integration, for the student orientation program.',
		],
		url: '',
	},
];

const certifications: CvEntry[] = [
	{
		id: 'cert-aws-ai',
		organization: 'AWS Certified AI Practitioner',
		role: 'Amazon Web Services',
		gpa: '',
		startDate: '2026-12',
		endDate: '2029-12',
		isPresent: false,
		period: 'Dec 2026 – Dec 2029',
		url: 'https://www.credly.com/badges/9e2263d5-a6b8-42e0-89f5-0982f332cb12/public_url',
		location: '',
		intro: '',
		bullets: [],
	},
	{
		id: 'cert-aws-restart',
		organization: 'AWS re/Start',
		role: 'Amazon Web Services',
		gpa: '',
		startDate: '2026-11',
		endDate: '2026-12',
		isPresent: false,
		period: 'Nov 2026 – Dec 2026',
		url: '',
		location: '',
		intro: '',
		bullets: [],
	},
	{
		id: 'cert-ai-prod',
		organization: 'AI Praktis untuk Produktivitas',
		role: 'Dicoding Indonesia',
		gpa: '',
		startDate: '2026-03',
		endDate: '',
		isPresent: false,
		period: 'Mar 2026',
		url: 'https://www.dicoding.com/certificates/0LZ0YQOK0X65',
		location: '',
		intro: '',
		bullets: [],
	},
	{
		id: 'cert-dl',
		organization: 'Membangun Proyek Deep Learning Tingkat Mahir',
		role: 'Dicoding Indonesia',
		gpa: '',
		startDate: '2026-03',
		endDate: '',
		isPresent: false,
		period: 'Mar 2026',
		url: 'https://www.dicoding.com/certificates/2VX3062WJXYQ',
		location: '',
		intro: '',
		bullets: [],
	},
	{
		id: 'cert-ai-basics',
		organization: 'Belajar Dasar AI',
		role: 'Dicoding Indonesia',
		gpa: '',
		startDate: '2026-03',
		endDate: '',
		isPresent: false,
		period: 'Mar 2026',
		url: 'https://www.dicoding.com/certificates/2VX3062NJXYQ',
		location: '',
		intro: '',
		bullets: [],
	},
];

const entriesBySection: Record<CvEntrySectionId, CvEntry[]> = {
	education,
	experience,
	organizations,
	certifications,
};

const skillRows: SkillRow[] = [
	{
		id: 'skill-hard',
		label: 'Hard Skills',
		value:
			'Artificial Intelligence, Machine Learning, Deep Learning, Computer Vision, Data Science, Data Analytics, Web Development',
	},
	{
		id: 'skill-soft',
		label: 'Soft Skills',
		value: 'Problem Solving, Communication, Teamwork',
	},
	{
		id: 'skill-lang',
		label: 'Languages',
		value: 'Bahasa Indonesia (Native), English (Beginner)',
	},
];

const sampleEntries: Record<CvEntrySectionId, CvEntry[]> = {
	education: [
		{
			id: 'sample-edu',
			organization: 'Northbridge Institute of Technology',
			location: 'Springfield, USA',
			startDate: '2021-08',
			endDate: '2025-05',
			isPresent: false,
			period: 'Aug 2021 – May 2025',
			role: 'Bachelor of Computer Science',
			gpa: '3.72/4.00',
			intro: '',
			bullets: ['Capstone: Built a campus course planner used by more than 200 students each semester.'],
			url: '',
		},
	],
	experience: [
		{
			id: 'sample-exp-brightline',
			organization: 'Brightline Software',
			location: 'Remote',
			startDate: '2025-06',
			endDate: '',
			isPresent: true,
			period: 'Jun 2025 – Present',
			role: 'Junior Software Engineer',
			gpa: '',
			intro: 'Product Engineering Team.',
			bullets: [
				'Built reusable React components and API routes for a customer onboarding portal used by 12,000 monthly users.',
				'Reduced dashboard load time by 35% by caching queries and splitting large reports into background jobs.',
				'Worked with designers and support staff to turn weekly feedback into tested product improvements.',
			],
			url: '',
		},
		{
			id: 'sample-exp-northbridge',
			organization: 'Northbridge IT Services',
			location: 'Springfield, USA',
			startDate: '2024-05',
			endDate: '2024-08',
			isPresent: false,
			period: 'May 2024 – Aug 2024',
			role: 'Web Development Intern',
			gpa: '',
			intro: '',
			bullets: [
				'Rebuilt the department events page with Next.js and added automated checks for registration forms.',
				'Documented content editing steps so student staff could publish updates without developer help.',
			],
			url: '',
		},
	],
	organizations: [
		{
			id: 'sample-org-computing',
			organization: 'Computing Society, Northbridge Institute of Technology',
			location: '',
			startDate: '2023-09',
			endDate: '2025-05',
			isPresent: false,
			period: 'Sep 2023 – May 2025',
			role: 'Technology Coordinator',
			gpa: '',
			intro: '',
			bullets: [
				'Coordinated workshop schedules and maintained the club website for weekly student-led coding sessions.',
				'Mentored first-year members on Git, debugging, and project presentation basics.',
			],
			url: '',
		},
	],
	certifications: [
		{
			id: 'sample-cert-aws',
			organization: 'AWS Certified Cloud Practitioner',
			role: 'Amazon Web Services',
			gpa: '',
			startDate: '2025-02',
			endDate: '2028-02',
			isPresent: false,
			period: 'Feb 2025 – Feb 2028',
			url: '',
			location: '',
			intro: '',
			bullets: [],
		},
		{
			id: 'sample-cert-data',
			organization: 'Google Data Analytics Certificate',
			role: 'Google',
			gpa: '',
			startDate: '2024-11',
			endDate: '',
			isPresent: false,
			period: 'Nov 2024',
			url: '',
			location: '',
			intro: '',
			bullets: [],
		},
	],
};

const sampleSkillRows: SkillRow[] = [
	{
		id: 'sample-skill-hard',
		label: 'Hard Skills',
		value: 'JavaScript, TypeScript, Python, SQL, React, Next.js, Node.js, PostgreSQL',
	},
	{
		id: 'sample-skill-soft',
		label: 'Soft Skills',
		value: 'Communication, Teamwork, Problem Solving, Documentation',
	},
];

const SAMPLE_CV_DATA: CvData = {
	header: {
		name: 'Alex Rivera',
		email: 'alex.rivera@example.com',
		linkedin: 'linkedin.com/in/alexrivera',
		website: 'alexrivera.dev',
		summary:
			'Computer Science graduate with experience building responsive web applications, internal dashboards, and data reports. Comfortable working across design, backend, and support teams to ship reliable features.',
		photo: '/sample-avatar.svg',
	},
	entries: sampleEntries,
	skills: sampleSkillRows,
	customSkills: {},
	sectionTitles: { ...DEFAULT_SECTION_TITLES },
};

/**
 * Content of the original LaTeX CV template, used as the published fallback.
 */
export const DEFAULT_CV_DATA: CvData = {
	header: {
		name: 'Dito Rifki Irawan',
		email: 'ditorifki.irawan@gmail.com',
		linkedin: 'linkedin.com/in/ditorifki',
		website: 'ditorifki.my.id',
		summary:
			'Informatics Engineering graduate, GPA 3.49. Worked on machine learning research, web development, and data reporting during an internship and as a teaching assistant at ITERA. Works well across teams and picks up new tools quickly.',
		photo: '/me.jpg',
	},
	entries: entriesBySection,
	skills: skillRows,
	customSkills: {},
	sectionTitles: { ...DEFAULT_SECTION_TITLES },
};

/**
 * Default design and structure settings matching the template PDF.
 */
export const DEFAULT_CV_CONFIG: CvConfig = {
	fontKey: 'heros',
	fontSize: 10,
	lineHeight: 1.2,
	linkColor: '#0055A0',
	marginX: 0.75,
	marginY: 0.7,
	showPhoto: true,
	uppercaseHeadings: true,
	justifyText: true,
	customSections: [],
	sectionOrder: [...DEFAULT_SECTION_ORDER],
	hiddenSections: [],
};

/**
 * Creates a fresh, unshared copy of the starting document.
 *
 * @returns Default CV document with cloned data and config.
 */
export function createDefaultDocument(): CvDocument {
	return {
		version: 1,
		data: structuredClone(DEFAULT_CV_DATA),
		config: structuredClone(DEFAULT_CV_CONFIG),
	};
}

/**
 * Creates a fresh blank CV with the same A4 structure and default style.
 *
 * @returns Empty document with built-in section titles and default design.
 */
export function createBlankDocument(): CvDocument {
	return {
		version: 1,
		data: {
			header: {
				name: '',
				email: '',
				linkedin: '',
				website: '',
				summary: '',
				photo: '',
			},
			entries: {
				education: [],
				experience: [],
				organizations: [],
				certifications: [],
			},
			skills: [],
			customSkills: {},
			sectionTitles: { ...DEFAULT_SECTION_TITLES },
		},
		config: {
			...structuredClone(DEFAULT_CV_CONFIG),
			showPhoto: false,
		},
	};
}

/**
 * Creates a fresh generic sample CV in the same ATS style.
 *
 * @returns Fictional sample document with default design settings.
 */
export function createSampleDocument(): CvDocument {
	return {
		version: 1,
		data: structuredClone(SAMPLE_CV_DATA),
		config: structuredClone(DEFAULT_CV_CONFIG),
	};
}
