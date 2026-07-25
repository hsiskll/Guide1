import { Folder, Chapter, Flashcard, PYQQuestion } from '../types';
import { loadAll95Chapters } from './polityChaptersList';
import laxmikanthMarkdown from './laxmikanth.md?raw';
import { segmentTextbookMarkdown } from '../utils/textbookSegmenter';

export const DEFAULT_FOLDERS: Folder[] = [
  {
    id: 'f-polity',
    name: 'Polity and Governance',
    subject: 'Polity',
    color: 'bg-indigo-950/80 border-indigo-800 text-indigo-200'
  },
  {
    id: 'f-economy',
    name: 'Economy',
    subject: 'Economy',
    color: 'bg-emerald-950/80 border-emerald-800 text-emerald-200'
  },
  {
    id: 'f-modern-history',
    name: 'Modern History',
    subject: 'History',
    color: 'bg-amber-950/80 border-amber-800 text-amber-200'
  },
  {
    id: 'f-ancient-history',
    name: 'Ancient History',
    subject: 'History',
    color: 'bg-orange-950/80 border-orange-900 text-orange-200'
  },
  {
    id: 'f-medieval-history',
    name: 'Medieval History',
    subject: 'History',
    color: 'bg-yellow-950/80 border-yellow-900 text-yellow-200'
  },
  {
    id: 'f-art-culture',
    name: 'Art and Culture',
    subject: 'History',
    color: 'bg-rose-950/80 border-rose-900 text-rose-200'
  },
  {
    id: 'f-geography',
    name: 'Geography',
    subject: 'Geography',
    color: 'bg-sky-950/80 border-sky-800 text-sky-200'
  },
  {
    id: 'f-environment-ecology',
    name: 'Environment and Ecology',
    subject: 'Environment',
    color: 'bg-teal-950/80 border-teal-800 text-teal-200'
  },
  {
    id: 'f-science-tech',
    name: 'Science and Technology',
    subject: 'Science',
    color: 'bg-slate-900 border-slate-750 text-slate-200'
  },
  {
    id: 'f-ir',
    name: 'International Relations',
    subject: 'Polity',
    color: 'bg-cyan-950/80 border-cyan-800 text-cyan-200'
  },
  {
    id: 'f-society',
    name: 'Society and Social Justice',
    subject: 'Polity',
    color: 'bg-violet-950/80 border-violet-800 text-violet-200'
  },
  {
    id: 'f-ethics',
    name: 'Ethics',
    subject: 'Ethics',
    color: 'bg-fuchsia-950/80 border-fuchsia-800 text-fuchsia-200'
  },
  {
    id: 'f-essay',
    name: 'Essay',
    subject: 'Ethics',
    color: 'bg-stone-900 border-stone-750 text-stone-200'
  },
  {
    id: 'f-security',
    name: 'Security',
    subject: 'Science',
    color: 'bg-zinc-900 border-zinc-750 text-zinc-200'
  },
  {
    id: 'f-disaster',
    name: 'Disaster Management',
    subject: 'Geography',
    color: 'bg-red-950/80 border-red-800 text-red-200'
  },
  {
    id: 'f-ca',
    name: 'Current Affairs',
    subject: 'CSAT',
    color: 'bg-blue-950/80 border-blue-800 text-blue-200'
  },
  {
    id: 'f-econ-optional',
    name: 'Economics Optional',
    subject: 'Economy',
    color: 'bg-lime-950/80 border-lime-800 text-lime-200'
  },
  {
    id: 'f-misc',
    name: 'Miscellaneous',
    subject: 'CSAT',
    color: 'bg-neutral-900 border-neutral-750 text-neutral-200'
  }
];

export const DEFAULT_PYQS = [
  {
    id: "PYQ_PRES_001",
    year: 2025,
    type: "Prelims",
    question: "With reference to the Indian polity, consider the following statements:\nI. An Ordinance can come into effect from a back date.\nII. An Ordinance can amend any Central Act.\nIII. An Ordinance can abridge a Fundamental Right.\nWhich of the statements given above are correct?",
    options: ["I and II only", "II and III only", "I and III only", "I, II and III"],
    answer: "A",
    answer_explanation: "Ordinances can be retrospective (back date) and can amend Central Acts, but cannot abridge Fundamental Rights (Article 13 includes ordinances in definition of 'law').",
    topic_tags: ["Ordinance", "Article 123", "Fundamental Rights", "Legislative Powers of President"],
    difficulty: "medium"
  },
  {
    id: "PYQ_PRES_002",
    year: 2025,
    type: "Prelims",
    question: "With reference to the Indian polity, consider the following statements:\nI. The Governor of a State is not answerable to any court for the exercise and performance of the powers and duties of his/her office.\nII. No criminal proceedings shall be instituted or continued against the Governor during his/her term of office.\nIII. Members of a State Legislature are not liable to any proceedings in any court in respect of anything said within the House.\nWhich of the statements given above are correct?",
    options: ["I and II only", "II and III only", "I and III only", "I, II and III"],
    answer: "D",
    answer_explanation: "All three are correct constitutional provisions. Governor has immunity from court proceedings (Article 361). MLAs have freedom of speech in legislature (Article 194).",
    topic_tags: ["Governor", "Immunity", "State Legislature", "Article 361", "Article 194"],
    difficulty: "hard"
  }
];

const HAND_CRAFTED_CHAPTERS: Chapter[] = [
  {
    id: "ch-pol-01",
    folderId: "f-polity",
    title: "Chapter 1 — Historical Background",
    description: "Traces the architectural evolution of the Indian Constitution through East India Company Rule and the subsequent British Crown Rule.",
    subject: "Polity",
    createdAt: new Date().toISOString(),
    source: "Verbatim Textbook",
    metadata: {
      book: "Indian Polity Textbook",
      chapter_number: 1,
      chapter_title: "Historical Background",
      part: "Part I — Constitutional Framework",
      articles: "None (Pre-constitutional)",
      subject: "Indian Polity"
    },
    chapter_intro: "The British came to India in 1600 as traders, in the form of East India Company, which had the exclusive right of trading in India under a charter granted by Queen Elizabeth I. In 1765, the Company, which till now had purely trading functions obtained the 'diwani' (i.e., rights over revenue and civil justice) of Bengal, Bihar and Orissa. This started its career as a territorial power.",
    chapter_background: "### Historical Background\n\nThe British came to India in 1600 as traders, in the form of East India Company, which had the exclusive right of trading in India under a charter granted by Queen Elizabeth I.\n\nIn 1765, the Company, which till now had purely trading functions, obtained the **'diwani'** (i.e., rights over revenue and civil justice) of Bengal, Bihar and Orissa. This started its career as a territorial power.\n\nFollowing the Mutiny of 1857, the British Crown assumed direct responsibility for the governance of India. This rule continued until India was granted independence on August 15, 1947.",
    important_articles: [],
    topics: [
      {
        id: "t-pol-01-01",
        title: "The Company Rule (1773–1858)",
        order: 1,
        full_text: "#### THE COMPANY RULE (1773–1858)\n\n##### 1. Regulating Act of 1773\nThis Act is of great constitutional importance because:\n• It was the first step taken by the British Government to control and regulate the affairs of the East India Company in India;\n• It recognized, for the first time, the political and administrative functions of the Company; and\n• It laid the foundations of central administration in India.\n\n**Key Provisions:**\n- It designated the Governor of Bengal as the **'Governor-General of Bengal'** and created an Executive Council of four members to assist him. The first such Governor-General was **Lord Warren Hastings**.\n- It made the governors of Bombay and Madras presidencies subordinate to the Governor-General of Bengal, unlike earlier when the three presidencies were independent of one another.\n- It provided for the establishment of a **Supreme Court at Calcutta (1774)** comprising one Chief Justice and three other judges.\n- It prohibited the servants of the Company from engaging in any private trade or accepting presents or bribes from the natives.\n- It strengthened the control of the British Government over the Company by requiring the Court of Directors (governing body of the Company) to report on its revenue, civil, and military affairs in India.\n\n##### 2. Pitt's India Act of 1784\nIn a bid to rectify the defects of the Regulating Act of 1773, the British Parliament passed the Amending Act of 1781, also known as the Act of Settlement. The next important act was the Pitt's India Act of 1784.\n\n**Key Provisions:**\n- It distinguished between the commercial and political functions of the Company.\n- It allowed the Court of Directors to manage the commercial affairs but created a new body called **Board of Control** to manage the political affairs. Thus, it established a system of **double government**.\n- It empowered the Board of Control to supervise and direct all operations of the civil and military government or revenues of the British possessions in India.\n- This was significant for two reasons: first, the Company's territories in India were for the first time called the *'British possessions in India'*; and second, the British Government was given the supreme control over Company's affairs and its administration in India.\n\n##### 3. Charter Act of 1833\nThis Act was the final step towards centralization in British India.\n\n**Key Provisions:**\n- It made the Governor-General of Bengal the **'Governor-General of India'** and vested in him all civil and military powers. Thus, the act created, for the first time, a Government of India having authority over the entire territorial area possessed by the British in India. **Lord William Bentinck** was the first Governor-General of India.\n- It deprived the Governor of Bombay and Madras of their legislative powers. The Governor-General of India was given exclusive legislative powers for the entire British India. The laws made under the previous acts were called Regulations, while laws made under this act were called **Acts**.\n- It ended the activities of the East India Company as a commercial body, which became a purely administrative body. It provided that the Company's territories in India were held by it *'in trust for His Majesty, His heirs and successors'*.\n- The Charter Act of 1833 attempted to introduce a system of open competition for selection of civil servants and stated that the Indians should not be debarred from holding any place, office, and employment under the Company. However, this provision was negated after opposition from the Court of Directors.\n\n##### 4. Charter Act of 1853\nThis was the last of the series of Charter Acts passed by the British Parliament between 1793 and 1853. It was a significant constitutional landmark.\n\n**Key Provisions:**\n- It separated, for the first time, the legislative and executive functions of the Governor-General's council. It provided for addition of six new members called legislative councillors to the council. In other words, it established a separate **Governor-General's Legislative Council**, which came to be known as the **Indian (Central) Legislative Council**.\n- This legislative wing of the council functioned as a mini-Parliament, adopting the same procedures as the British Parliament. Thus, legislation, for the first time, was treated as a special function of the government, requiring special machinery and special process.\n- It introduced an **open competition system** of selection and recruitment of civil servants. The covenanted civil service was thus thrown open to the Indians also. Accordingly, the **Macaulay Committee** (the Committee on the Indian Civil Service) was appointed in 1854.\n- It introduced, for the first time, local representation in the Indian (Central) Legislative Council. Of the six new legislative members of the Governor-General's council, four members were appointed by the local (provincial) governments of Madras, Bombay, Bengal and Agra.\n\n---\n\n###### Table 1.1: Evolution of Governance during Company Rule\n| Act | Executive Changes | Legislative Changes | Centralisation Focus |\n|---|---|---|---|\n| **1773** | Created GG of Bengal & 4-member Executive Council | Court of Directors reports to British Crown | Subordinated Bombay & Madras to Bengal |\n| **1784** | System of Double Government (Board of Control added) | Board of Control supervises civil/military affairs | British Crown asserts supreme administrative control |\n| **1833** | Designated GG of India with full civil & military power | Deprived Bombay & Madras governors of legislative powers | Final step of centralisation in British India |\n| **1853** | Executive council separated from legislative wing | Established 6-member Indian Legislative Council (mini-Parliament) | Introduced local representation in Legislative Council |",
        key_concepts: [
          {
            concept: "Regulating Act of 1773 — First Centralised step",
            explanation: "Designated Governor of Bengal as 'Governor-General of Bengal' (Lord Warren Hastings), subordinate governors of Bombay and Madras, established Supreme Court at Calcutta (1774), and banned private trade for servants.",
            exam_angle: "UPSC focuses on the beginning of centralized administration. Note that Lord Warren Hastings was the first to benefit from this centralization."
          },
          {
            concept: "Pitt's India Act of 1784 — Double Government",
            explanation: "Created 'Board of Control' for political affairs while 'Court of Directors' kept commercial affairs. Company's lands designated 'British possessions'.",
            exam_angle: "Double Government (commercial vs political division) was introduced here. Do not confuse with Provincial Dyarchy of 1919."
          },
          {
            concept: "Charter Act of 1833 — Peak Centralisation",
            explanation: "GG of Bengal became GG of India (Lord William Bentinck) with exclusive legislative powers. Ended EIC's commercial functions completely.",
            exam_angle: "This act represents peak centralization of the legislative power in British India, stripping Bombay/Madras of legislative powers."
          },
          {
            concept: "Charter Act of 1853 — Mini-Parliament established",
            explanation: "Separated legislative and executive duties of Governor-General's council, introduced Central Legislative Council (mini-Parliament), threw Civil Services open to competition.",
            exam_angle: "Mark the origin of separate legislative process and covenanted civil services representation for Indians under Macaulay Committee (1854)."
          }
        ],
        pyq_ids: [],
        mains_questions: [
          {
            question: "Assess how the Charter Acts from 1833 to 1853 progressively shaped representative and administrative institutions in British India. (250 words)",
            answer_skeleton: {
              intro: "The Charter Acts of 1833 and 1853 marked critical phases in transitioning the East India Company from a merchant power into a centralized administrative trustee.",
              body_points: [
                "1833 Centralisation: Created Governor-General of India, centralized all legislative powers, stripped regional presidencies, ended EIC's trading functions.",
                "1853 Institutional Differentiation: Separated legislative and executive functions of GG's Council; created the Central Legislative Council acting as a mini-Parliament.",
                "Administrative Reforms: Threw Civil Services open to Indians via open competitive examinations based on Macaulay Committee recommendations."
              ],
              conclusion: "These acts set structural precedents for modern parliamentary and civil services frameworks of independent India."
            }
          }
        ],
        socratic_questions: [
          "Why did the British crown wait until the 1858 rebellion to take direct control, instead of absorbing the territory when commercial functions were stripped in 1833?",
          "How did Macaulay's open competitive exam structure impact traditional administrative power structures in colonial India?"
        ],
        feynman_prompts: [
          "Explain the system of 'Double Government' introduced by the Pitt's India Act of 1784 as if you are explaining a split management board to a colleague."
        ],
        ca_angles: [
          "Administrative centralized frameworks in contemporary Indian civil service vs colonial legacies."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "Company Rule Landmark Acts",
            type: "overview",
            content: "Four main acts defined the Company Rule:\n• Regulating Act of 1773 (First control step)\n• Pitt's India Act of 1784 (Double Government)\n• Charter Act of 1833 (Peak Centralisation)\n• Charter Act of 1853 (Separation of Powers)"
          }
        ]
      },
      {
        id: "t-pol-01-02",
        title: "The Crown Rule (1858–1947)",
        order: 2,
        full_text: "#### THE CROWN RULE (1858–1947)\n\n##### 1. Government of India Act of 1858\nThis significant Act was enacted in the wake of the Revolt of 1857—also known as the First War of Independence or the 'sepoy mutiny'. The Act, known as the **Act for the Good Government of India**, abolished the East India Company, and transferred the powers of government, territories, and revenues to the British Crown.\n\n**Key Provisions:**\n- It provided that India henceforth was to be governed by, and in the name of, Her Majesty. It changed the designation of Governor-General of India to that of **Viceroy of India**. The Viceroy was the direct representative of the British Crown in India. **Lord Canning** became the first Viceroy of India.\n- It ended the system of double government by abolishing the Board of Control and Court of Directors.\n- It created a new office, **Secretary of State for India**, vested with complete authority and control over Indian administration. The Secretary of State was a member of the British Cabinet and was responsible ultimately to the British Parliament.\n- It established a **15-member Council of India** to assist the Secretary of State for India. The council was an advisory body. The Secretary of State was made the chairman of the council.\n\n##### 2. Indian Councils Act of 1861\nAfter the great revolt of 1857, the British Government felt the necessity of seeking the cooperation of the Indians in the administration of their country. In pursuance of this policy of association, three Indian Councils Acts were passed by the British Parliament in 1861, 1892 and 1909. The Indian Councils Act of 1861 is an important constitutional and political landmark.\n\n**Key Provisions:**\n- It made a beginning of representative institutions by associating Indians with the law-making process. It provided that the Viceroy should nominate some Indians as non-official members of his expanded council. In 1862, **Lord Canning**, the then Viceroy, nominated three Indians to his legislative council—the **Raja of Benares, the Maharaja of Patiala, and Sir Dinkar Rao**.\n- It initiated the process of **decentralization** by restoring the legislative powers to the Bombay and Madras Presidencies. It thus reversed the centralizing tendency that started from the Regulating Act of 1773 and reached its climax under the Charter Act of 1833.\n- It provided for the establishment of new legislative councils for Bengal, North-Western Provinces and Punjab, which were established in 1862, 1886 and 1897 respectively.\n- It empowered the Viceroy to make rules and orders for the more convenient transaction of business in the council. It also gave recognition to the **'portfolio' system**, introduced by Lord Canning in 1859. Under this, a member of the Viceroy's executive council was made in-charge of one or more departments.\n- It empowered the Viceroy to issue **ordinances**, without the concurrence of the legislative council, during an emergency. The life of such an ordinance was **six months**.\n\n##### 3. Indian Councils Act of 1909 (Morley-Minto Reforms)\nThis Act is also known as Morley-Minto Reforms (Lord Morley was the then Secretary of State for India and Lord Minto was the then Viceroy of India).\n\n**Key Provisions:**\n- It considerably increased the size of the legislative councils, both Central and provincial. The number of members in the Central Legislative Council was raised from 16 to 60.\n- It retained official majority in the Central Legislative Council but allowed the provincial legislative councils to have non-official majority.\n- It enlarged the deliberative functions of the legislative councils at both levels. For example, members were allowed to ask supplementary questions, move resolutions on the budget, and so on.\n- It provided (for the first time) for the association of Indians with the Executive Councils of the Viceroy and Governors. **Satyendra Prasad Sinha** became the first Indian to join the Viceroy's Executive Council. He was appointed as the **law member**.\n- It introduced a system of **communal representation** for Muslims by accepting the concept of **'separate electorate'**. Under this, the Muslim members were to be elected only by Muslim voters. Thus, the Act 'legalized communalism' and Lord Minto came to be known as the **Father of Communal Electorate**.\n\n##### 4. Government of India Act of 1919 (Montagu-Chelmsford Reforms)\nOn August 20, 1917, the British Government declared, for the first time, that its objective was the gradual introduction of responsible government in India. The Government of India Act of 1919 was thus enacted, which came into force in 1921. This Act is also known as Montagu-Chelmsford Reforms.\n\n**Key Provisions:**\n- It relaxed the central control over the provinces by demarcating and separating the central and provincial subjects. The central and provincial legislatures were authorized to make laws on their respective list of subjects.\n- It further divided the provincial subjects into two parts—**transferred and reserved**. The transferred subjects were to be administered by the Governor with the aid of ministers responsible to the Legislative Council. The reserved subjects, on the other hand, were to be administered by the Governor and his executive council without being responsible to the Legislative Council. This dual scheme of governance was known as **'dyarchy'** (a term derived from the Greek word *di-arche* meaning double rule). However, this experiment was largely unsuccessful.\n- It introduced, for the first time, **bicameralism** and **direct elections** in the country. Thus, the Indian Legislative Council was replaced by a bicameral legislature consisting of an Upper House (Council of State) and a Lower House (Legislative Assembly).\n- It required that three of the six members of the Viceroy's Executive Council (other than the Commander-in-Chief) were to be Indian.\n- It extended the principle of communal representation by providing separate electorates for **Sikhs, Indian Christians, Anglo-Indians and Europeans**.\n- It granted franchise to a limited number of people on the basis of property, tax or education.\n- It created a new office of the High Commissioner for India in London and transferred to him some of the functions hitherto performed by the Secretary of State for India.\n- It provided for the establishment of a **Public Service Commission**. Hence, a Central Public Service Commission was set up in 1926 for recruiting civil servants.\n- It separated, for the first time, provincial budgets from the Central budget and authorized the provincial legislatures to enact their budgets.\n- It provided for the appointment of a statutory commission to inquire into and report on its working after ten years of its coming into force (leading to the Simon Commission in 1927).\n\n##### 5. Government of India Act of 1935\nThe Act marked a second milestone towards a completely responsible government in India. It was a detailed and lengthy document having 321 Sections and 10 Schedules.\n\n**Key Provisions:**\n- It provided for the establishment of an **All-India Federation** consisting of provinces and princely states as units. The Act divided the powers between the Centre and units in terms of three lists—**Federal List** (for Centre, with 59 items), **Provincial List** (for provinces, with 54 items) and the **Concurrent List** (for both, with 36 items). **Residuary powers** were given to the Viceroy. However, the federation never came into being as the princely states did not join it.\n- It **abolished dyarchy in the provinces** and introduced **'provincial autonomy'** in its place. The provinces were allowed to act as autonomous units of administration in their defined spheres.\n- It provided for the adoption of **dyarchy at the Centre**. Consequently, the federal subjects were divided into reserved subjects and transferred subjects. However, this provision did not come into operation at all.\n- It introduced bicameralism in six out of eleven provinces (Bengal, Bombay, Madras, Bihar, Assam and the United Provinces).\n- It further extended the principle of communal representation by providing separate electorates for depressed classes (scheduled castes), women and labor (workers).\n- It abolished the Council of India, established by the Government of India Act of 1858.\n- It extended franchise. About 10 per cent of the total population got the voting right.\n- It provided for the establishment of a **Reserve Bank of India** to control the currency and credit of the country.\n- It provided for the establishment of not only a Federal Public Service Commission but also a Provincial Public Service Commission and Joint Public Service Commission for two or more provinces.\n- It provided for the establishment of a **Federal Court**, which was set up in 1937.\n\n---\n\n###### Table 1.2: Comparative Summary of Crown Rule Acts\n| Feature | GOI Act 1858 | ICA 1861 | ICA 1909 | GOI Act 1919 | GOI Act 1935 |\n|---|---|---|---|---|---|\n| **Viceroy Status** | Head of State (Lord Canning first) | Given ordinance making power (6 months) | Associated Indian law member in Council | Exec council must have 3/6 Indians | Held supreme residuary powers |\n| **Legislative Structure** | Advisory 15-member Council of India | Associated Indian non-official members | Expanded council size; supplementary questions | Introduced bicameralism (Council of State / Leg Assembly) | Federal Legislature (Federation proposed but failed) |\n| **Electorate Policy** | N/A | N/A | Separate Electorate for Muslims | Extended separate electorate to Sikhs, Christians, etc. | Separate electorate for SCs, women, labor |\n| **Devolution of Power** | Highly centralized under Secretary of State | Initiated Decentralisation (Bombay/Madras) | Non-official majority in provinces | Provincial Dyarchy (Transferred/Reserved) | Abolished Dyarchy in provinces; Provincial Autonomy |",
        key_concepts: [
          {
            concept: "Government of India Act of 1858 — Liquidated EIC",
            explanation: "Enacted after the 1857 Mutiny. It transferred administrative controls directly to the British Crown, replaced GG with Viceroy (Lord Canning), created Secretary of State for India, and abolished Double Government.",
            exam_angle: "The act focused heavily on administrative efficiency and crown oversight. It did not alter the internal system of governance in India significantly, apart from the Viceroy's title change."
          },
          {
            concept: "Indian Councils Act of 1861 — Devolution Initiated",
            explanation: "Restored legislative powers to Madras & Bombay (reversing 1833 centralization), legalized the 'portfolio system' ( Canning 1859), and authorized emergency ordinances.",
            exam_angle: "Decentralisation marks its constitutional birth here. This is a very high-yield concept in UPSC prelims questions."
          },
          {
            concept: "Morley-Minto Reforms (1909) — Communal electorates",
            explanation: "First separate electorates for Muslims. Satyendra Prasad Sinha joined Viceroy's executive council as law member.",
            exam_angle: "Lord Minto is known as the 'Father of Communal Electorate'. Remember that separate electorates were restricted only to Muslims in this act."
          },
          {
            concept: "Montagu-Chelmsford Reforms (1919) — Provincial Dyarchy",
            explanation: "Separated Central/Provincial lists, established Dyarchy in provinces (transferred and reserved subjects), set up bicameral legislature at the Center, and created Central Public Service Commission (1926).",
            exam_angle: "Note that Dyarchy was provincial under this act, and separate electorates were extended to Sikhs, Christians, Anglo-Indians, and Europeans."
          },
          {
            concept: "Government of India Act of 1935 — Autonomy & Federation",
            explanation: "Proposed All-India Federation, abolished Provincial Dyarchy (replacing with Provincial Autonomy), introduced central Dyarchy (not implemented), established Federal Court (1937), RBI, and three legislative lists.",
            exam_angle: "This act provided the core structural bedrock of independent India's Constitution. Pay attention to list allocations and residuary powers going to the Viceroy."
          }
        ],
        pyq_ids: [],
        mains_questions: [
          {
            question: "Discuss the structural and political defects of the system of provincial Dyarchy introduced under the Government of India Act of 1919, and evaluate why it was subsequently replaced by Provincial Autonomy in 1935. (250 words)",
            answer_skeleton: {
              intro: "Dyarchy, meaning dual rule, was introduced in provinces by the Act of 1919 as a transitional measure towards responsible government, splitting provincial subjects into Transferred and Reserved categories.",
              body_points: [
                "Transferred subjects (Education, Health) were governed by ministers answerable to the legislature, but had no financial control.",
                "Reserved subjects (Finance, Police) remained with the Governor's executive council, denying ministers real administrative authority.",
                "Deadlocks and lack of collective ministerial responsibility led to the failure of dyarchy.",
                "The 1935 Act replaced dyarchy with Provincial Autonomy, making provincial ministers fully responsible for all provincial departments."
              ],
              conclusion: "This change marked a massive shift toward federalism and parliamentary governance."
            }
          }
        ],
        socratic_questions: [
          "How did separate electorates under the Morley-Minto reforms alter the course of national identity and political representation?",
          "How autonomous were provinces under the 1935 Act if Governors retained absolute veto and emergency powers?"
        ],
        feynman_prompts: [
          "Explain the difference between provincial 'Dyarchy' in the 1919 Act and provincial 'Autonomy' in the 1935 Act to an high-school student."
        ],
        ca_angles: [
          "The federal division of powers in Seventh Schedule vs the Federal/Provincial lists of 1935."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "Crown Rule Milestones",
            type: "overview",
            content: "Key acts under the British Crown:\n• GOI Act 1858 (Crown assumes direct control)\n• ICA 1861 (Decentralisation & Ordinance system)\n• ICA 1909 (Morley-Minto: Separate Muslim Electorates)\n• GOI Act 1919 (Montagu-Chelmsford: Provincial Dyarchy)\n• GOI Act 1935 (Provincial Autonomy & Federal Court)"
          }
        ]
      }
    ]
  },
  {
    id: "ch-pol-02",
    folderId: "f-polity",
    title: "Chapter 2 — Making of the Constitution",
    description: "Examines the composition of the Constituent Assembly, its working sessions, the Drafting Committee, and the final enactment.",
    subject: "Polity",
    createdAt: new Date().toISOString(),
    source: "Verbatim Textbook",
    metadata: {
      book: "Indian Polity Textbook",
      chapter_number: 2,
      chapter_title: "Making of the Constitution",
      part: "Part I — Constitutional Framework",
      articles: "None (Pre-constitutional)",
      subject: "Indian Polity"
    },
    chapter_intro: "It was in 1934 that the idea of a Constituent Assembly for India was put forward for the first time by M. N. Roy, a pioneer of communist movement in India. In 1935, the Indian National Congress (INC), for the first time, officially demanded a Constituent Assembly to frame the Constitution of India.",
    chapter_background: "### Making of the Constitution\n\nIt was in 1934 that the idea of a Constituent Assembly for India was put forward for the first time by **M. N. Roy**, a pioneer of communist movement in India.\n\nIn 1935, the Indian National Congress (INC), for the first time, officially demanded a Constituent Assembly to frame the Constitution of India.\n\nThis demand was finally accepted in principle by the British Government in what is known as the **'August Offer' of 1940**. In 1942, Sir Stafford Cripps came to India with a draft proposal on the framing of an independent Constitution, which was rejected by the Muslim League. Finally, the **Cabinet Mission Plan** was sent to India, which formulated the scheme for the Constituent Assembly.",
    important_articles: [],
    topics: [
      {
        id: "t-pol-02-01",
        title: "Demand & Composition of the Assembly",
        order: 1,
        full_text: "#### COMPOSITION OF THE CONSTITUENT ASSEMBLY\n\nThe Constituent Assembly was constituted in November 1946 under the scheme formulated by the **Cabinet Mission Plan**. The salient features of the scheme were:\n\n1. **Total Strength:** The total strength of the Constituent Assembly was to be **389**. Of these, **296 seats** were to be allotted to British India and **93 seats** to the Princely States.\n2. **Seat Allocation:** Seats allocated to each province were to be divided among the three principal communities—**Muslims, Sikhs and General** (all except Muslims and Sikhs), in proportion to their population.\n3. **Method of Election:** The representatives of British Provinces were to be elected by the members of that community in the provincial legislative assemblies. This election was by the method of **proportional representation by means of a single transferable vote**.\n4. **Princely States Nominees:** The representatives of the Princely States were to be nominated by the heads of the Princely States.\n\nThus, it is clear that the Constituent Assembly was to be a **partly elected and partly nominated body**. Furthermore, the members were to be indirectly elected by the members of the provincial assemblies, who themselves were elected on a limited franchise.\n\nThe elections to the Constituent Assembly (for 296 seats allotted to British Indian Provinces) were held in July-August 1946. The Indian National Congress won 208 seats, the Muslim League won 73 seats, and the small groups and independents got the remaining 15 seats. However, the 93 seats allotted to the Princely States were not filled as they decided to stay away from the Constituent Assembly.\n\nFollowing the partition under the **Mountbatten Plan of June 3, 1947**, the Muslim League members (from the areas included in Pakistan) withdrew from the Constituent Assembly. Consequently, the total strength of the Assembly was reduced to **299**.",
        key_concepts: [
          {
            concept: "Constituent Assembly composition (November 1946)",
            explanation: "Formulated under Cabinet Mission Plan. Original strength: 389 (296 British India, 93 Princely States). Partition reduced this to 299 seats total.",
            exam_angle: "The assembly was partly elected (indirectly by provincial assemblies) and partly nominated (by heads of Princely States). This dual composition is a popular UPSC target."
          },
          {
            concept: "Cabinet Mission Plan vs Cripps Proposal",
            explanation: "Cripps proposal (1942) was rejected by the Muslim League because it did not agree to partition. Cabinet Mission Plan (1946) proposed a single assembly while satisfying League's seat proportionality concerns.",
            exam_angle: "Note that the Constituent Assembly was formed specifically under the Cabinet Mission Plan of 1946."
          }
        ],
        pyq_ids: [],
        mains_questions: [
          {
            question: "Analyze the composition and limitations of the Constituent Assembly of India. To what extent can it be characterized as a representative body? (250 words)",
            answer_skeleton: {
              intro: "The Constituent Assembly was formed in 1946 under the Cabinet Mission Plan with a mandate to frame a constitution for independent India.",
              body_points: [
                "Democratic Representative Nature: Indirectly elected by members of provincial legislatures, who were themselves elected under limited franchise; however, it contained stalwarts from all sections, religions, and regions.",
                "Composition Limitations: Partly nominated by princely states, heavily dominated by the Congress (Granville Austin called it 'a one-party assembly in a one-party state').",
                "Wide-spectrum representation: Dr. Ambedkar, Sardar Patel, Nehru, and diverse legal experts represented divergent ideologies despite the party concentration."
              ],
              conclusion: "Despite indirect election limits, its consensual approach and debates ensured a truly democratic and universally accepted foundational document."
            }
          }
        ],
        socratic_questions: [
          "If the Constituent Assembly had been elected via direct adult franchise, how differently might the fundamental rights or property rights chapters been drafted?",
          "Why did princely state representatives stay away initially, and what triggered their gradual joining in 1947?"
        ],
        feynman_prompts: [
          "Explain why the Indian Constituent Assembly is called a 'partly elected and partly nominated' body and how its seats were divided among provinces and princely states."
        ],
        ca_angles: [
          "Demands for proportional representation and modern debate styles in the Parliament of India."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "Assembly Seats Allocation",
            type: "overview",
            content: "Original Strength: 389 Seats\n• 292 elected by Provincial Assemblies\n• 4 from Chief Commissioners' Provinces\n• 93 nominated by Princely States\n\nPost-Partition Strength: 299 Seats\n(Muslim League members withdrew)"
          }
        ]
      },
      {
        id: "t-pol-02-02",
        title: "Working & Committees of the Assembly",
        order: 2,
        full_text: "#### WORKING OF THE CONSTITUENT ASSEMBLY\n\nThe Constituent Assembly held its first meeting on **December 9, 1946**. The Muslim League boycotted the meeting and insisted on a separate state of Pakistan. The meeting was, thus, attended by only 211 members. **Dr. Sachchidanand Sinha**, the oldest member, was elected as the temporary President of the Assembly, following the French practice.\n\nLater, on December 11, 1946, **Dr. Rajendra Prasad** was elected as the permanent President of the Assembly. Both **H.C. Mukherjee** and **V.T. Krishnamachari** were elected as the Vice-Presidents of the Assembly. In other words, the Assembly had two Vice-Presidents.\n\n##### Objectives Resolution\nOn **December 13, 1946**, Jawaharlal Nehru moved the historic **'Objectives Resolution'** in the Assembly. It laid down the fundamentals and philosophy of the constitutional structure. It declared:\n- India as an Independent Sovereign Republic;\n- Power and authority of independent India derived from the people;\n- Guaranteed justice, equality, freedom, and protection of minorities/depressed classes.\nThe Resolution was unanimously adopted by the Assembly on **January 22, 1947**. Its modified version forms the **Preamble** of the present Constitution.\n\n##### Committees of the Constituent Assembly\nThe Constituent Assembly appointed a number of committees to deal with different tasks of constitution-making. Out of these, eight were major committees and the others were minor committees.\n\n**Major Committees & Chairmen:**\n- **Drafting Committee:** Dr. B.R. Ambedkar\n- **Union Powers Committee:** Jawaharlal Nehru\n- **Union Constitution Committee:** Jawaharlal Nehru\n- **Provincial Constitution Committee:** Sardar Patel\n- **Advisory Committee on Fundamental Rights, Minorities and Tribal and Excluded Areas:** Sardar Patel\n- **Rules of Procedure Committee:** Dr. Rajendra Prasad\n- **States Committee (Committee for Negotiating with States):** Jawaharlal Nehru\n- **Steering Committee:** Dr. Rajendra Prasad\n\n##### The Drafting Committee\nAmong all the committees, the most important committee was the **Drafting Committee** set up on **August 29, 1947**. It was charged with the task of preparing a draft of the new Constitution. It consisted of seven members:\n1. Dr. B.R. Ambedkar (Chairman)\n2. N. Gopalaswamy Ayyangar\n3. Alladi Krishnaswamy Ayyar\n4. Dr. K.M. Munshi\n5. Syed Mohammad Saadullah\n6. N. Madhava Rau (replaced B.L. Mitter who resigned due to ill-health)\n7. T.T. Krishnamachari (replaced D.P. Khaitan who died in 1948)\n\n##### Enactment & Enforcement\nThe Assembly adopted, enacted, and gave to themselves the Constitution on **November 26, 1949**. It contained a Preamble, 395 Articles, and 8 Schedules. The Preamble was enacted *after* the entire Constitution was already enacted.\n\nWhile some provisions (Citizenship, Elections, Provisional Parliament) came into force immediately on November 26, 1949, the major portion came into force on **January 26, 1950**—celebrated as the **Republic Day**. January 26 was specifically chosen because of its historical significance: the **Poorna Swaraj** day was celebrated on this date in 1930, following the Lahore Session (1929) of the INC.\n\n---\n\n###### Table 2.1: Key Assembly Committees and Leadership\n| Committee Name | Committee Status | Chairman |\n|---|---|---|\n| **Drafting Committee** | Major | Dr. B.R. Ambedkar |\n| **Union Powers Committee** | Major | Jawaharlal Nehru |\n| **Union Constitution Committee** | Major | Jawaharlal Nehru |\n| **Provincial Constitution Committee** | Major | Sardar Vallabhbhai Patel |\n| **Rules of Procedure Committee** | Major | Dr. Rajendra Prasad |\n| **Steering Committee** | Major | Dr. Rajendra Prasad |",
        key_concepts: [
          {
            concept: "First Assembly Session (December 9, 1946)",
            explanation: "Attended by 211 members. Dr. Sachchidanand Sinha chosen temporary President (French practice). Dr. Rajendra Prasad elected permanent President (Dec 11, 1946). Mukherjee & Krishnamachari as VPs.",
            exam_angle: "The assembly had TWO Vice-Presidents. This detail is frequently missed by aspirants."
          },
          {
            concept: "Objectives Resolution (December 13, 1946)",
            explanation: "Moved by Nehru, adopted Jan 22, 1947. Laid the baseline philosophy of Indian republic. Formed the foundation of the modern Preamble.",
            exam_angle: "Adopted on Jan 22, 1947 (unanimously). Be clear on the moving date vs the adoption date."
          },
          {
            concept: "Drafting Committee Composition (August 29, 1947)",
            explanation: "7-member drafting body headed by Dr. B.R. Ambedkar. Key members: Ayyangar, Ayyar, Munshi, Saadullah, Rau (replaced Mitter), and Krishnamachari (replaced Khaitan).",
            exam_angle: "UPSC occasionally tests on the specific names of the Drafting Committee members. Memorize this list."
          },
          {
            concept: "Enforcement Date Choice (January 26, 1950)",
            explanation: "Major parts of the Constitution came into effect on January 26, commemorating the Poorna Swaraj declaration of Lahor session (1930).",
            exam_angle: "Differentiate between Enactment Date (Nov 26, 1949) and Enforcement Date (Jan 26, 1950)."
          }
        ],
        pyq_ids: [],
        mains_questions: [
          {
            question: "The Objectives Resolution moved by Pandit Nehru was not just a declaration of intent, but a detailed architectural design of the future Indian polity. Elaborate. (150 words)",
            answer_skeleton: {
              intro: "On Dec 13, 1946, Nehru moved the Objectives Resolution, setting the philosophical and ethical blueprint for the Constituent Assembly.",
              body_points: [
                "Democratic Sovereignty: Declared that all power and authority of independent India flow from its citizens.",
                "Socialist-Secular Core: Promised socio-economic justice, equality, and essential freedoms.",
                "Minority Safeguards: Provided solemn undertakings for the welfare of tribal, backward, and depressed classes."
              ],
              conclusion: "Its ideals directly shaped the Preamble, Fundamental Rights, and Directive Principles of State Policy."
            }
          }
        ],
        socratic_questions: [
          "Why was the Preamble enacted after the rest of the Constitution was already approved?",
          "How did the advisory role of Sir B.N. Rau shape the initial draft of the constitution?"
        ],
        feynman_prompts: [
          "Tell the story of how and why January 26 was chosen as India's Republic Day, highlighting the Lahore Session of 1929."
        ],
        ca_angles: [
          "Constitution Day celebrations on November 26 and public awareness of core duties."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "Assembly Timeline",
            type: "overview",
            content: "Crucial Dates:\n• Dec 9, 1946: First Meeting\n• Dec 13, 1946: Objectives Resolution moved\n• Jan 22, 1947: Objectives Resolution adopted\n• Aug 29, 1947: Drafting Committee formed\n• Nov 26, 1949: Constitution adopted & enacted\n• Jan 26, 1950: Constitution enforced"
          }
        ]
      }
    ]
  },
  {
    id: "ch-pol-03",
    folderId: "f-polity",
    title: "Chapter 3 — Concept of the Constitution",
    description: "Deconstructs the meaning of a constitution, its key functions, basic qualities, and standard political classifications.",
    subject: "Polity",
    createdAt: new Date().toISOString(),
    source: "Verbatim Textbook",
    metadata: {
      book: "Indian Polity Textbook",
      chapter_number: 3,
      chapter_title: "Concept of the Constitution",
      part: "Part I — Constitutional Framework",
      articles: "None (Conceptual)",
      subject: "Indian Polity"
    },
    chapter_intro: "A constitution is a set of fundamental principles or established precedents according to which a state or other organization is governed. These rules together make up, i.e. constitute, what the entity is.",
    chapter_background: "### Concept of the Constitution\n\nA constitution is the **organic law** of a state. It establishes the character and organization of its government, defines the relationship of its parts, and prescribes the extent of executive, legislative, and judicial power.\n\nIt is not a mere document, but a living instrument that drives social transformation, balances state powers, and reflects the collective goals and aspirations of its people.",
    important_articles: [],
    topics: [
      {
        id: "t-pol-03-01",
        title: "Meaning & Key Functions",
        order: 1,
        full_text: "#### THE MEANING AND FUNCTIONS OF A CONSTITUTION\n\nIn political philosophy, a constitution represents the **fundamental law of the land**. It sits at the top of the legal hierarchy; every other law, regulation, or administrative act must conform to it.\n\n##### Core Functions of a Constitution\nAccording to classic political science theory, a constitution serves several essential functions:\n\n1. **Societal Coordination:** The first function of a constitution is to provide a set of basic rules that allow for minimal coordination among members of a society. This coordination is backed by legal force, ensuring trust among diverse social groups.\n2. **Decision-Making Power Allocation:** A constitution specifies who has the primary power to make decisions in a society. It decides how the government will be constituted (e.g., presidential vs. parliamentary systems).\n3. **Limitation of State Authority:** A constitution sets limits on what a government can impose on its citizens. These limits are fundamental in the sense that the government may never trespass them (e.g., through a bill of Fundamental Rights).\n4. **Expression of Collective Aspirations:** A constitution enables the government to fulfill the aspirations of a society and create conditions for a just society (e.g., through Directive Principles in the Indian context).\n\n##### Constitutionalism\nIt is crucial to differentiate between a 'constitution' and **'constitutionalism'**. \n- Having a constitution does not automatically guarantee constitutionalism.\n- Constitutionalism is a political philosophy that insists that the authority of government is derived from, and limited by, a body of fundamental law.\n- It represents the principle of **limited government** and stands in absolute opposition to arbitrary rule or totalitarian authority.",
        key_concepts: [
          {
            concept: "Meaning of a Constitution",
            explanation: "The supreme legal and political document of a state that sets the power balance, structures public institutions, and lists basic rights.",
            exam_angle: "Always link the concept of a constitution to the concept of the 'Rule of Law' and organic, supreme legislation."
          },
          {
            concept: "Constitutionalism — Limited Government",
            explanation: "The core principle that government power must be legally limited, checked, and non-arbitrary. A state may have a constitution but still lack constitutionalism (e.g. authoritarian states).",
            exam_angle: "UPSC frequently asks conceptual questions on Constitutionalism. It means 'Limited Government' — memorize this exact synonym phrase."
          }
        ],
        pyq_ids: [],
        mains_questions: [
          {
            question: "Explain the concept of 'Constitutionalism'. How does the Indian Constitution embody this concept? (250 words)",
            answer_skeleton: {
              intro: "Constitutionalism is the political doctrine of limited governance under a supreme legal authority, preventing arbitrary exercise of power.",
              body_points: [
                "Indian Constitutionalism limits state power via Fundamental Rights (Part III) which restrict executive/legislative actions.",
                "Separation of Powers & Checks: Independent Judiciary with Judicial Review powers (Article 13, 32, 226).",
                "Federal Structure: Allocates authority between the Union and States, preventing monopoly."
              ],
              conclusion: "The Basic Structure Doctrine (Kesavananda Bharati, 1973) represents the ultimate peak of constitutionalism in India."
            }
          }
        ],
        socratic_questions: [
          "Can a nation have a highly progressive written constitution but still completely lack constitutionalism?",
          "How do non-justiciable directive principles reinforce constitutionalism if they cannot be enforced in a court?"
        ],
        feynman_prompts: [
          "Explain the difference between a 'constitution' and 'constitutionalism' using the analogy of a game's rulebook and the referee's integrity."
        ],
        ca_angles: [
          "Judicial review debates on 9th Schedule and constitutional boundaries."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "What is Constitutionalism?",
            type: "concept",
            content: "Key Synonyms:\n• Limited Government\n• Non-arbitrary power\n• Rule of Law\n\nHaving a constitution is NOT equal to constitutionalism.\nConstitutionalism requires real, institutional, and judicial limitations on executive/legislative power."
          }
        ]
      },
      {
        id: "t-pol-03-02",
        title: "Constitutional Classifications",
        order: 2,
        full_text: "#### CLASSIFICATION OF CONSTITUTIONS\n\nConstitutions are traditionally classified into several pairs of categories based on their origin, form, and amendment mechanics.\n\n##### 1. Written vs. Unwritten\n- **Written Constitution:** A written constitution is carefully drafted and codified in a single, systematic document at a specific point in history (e.g., the United States Constitution and the Indian Constitution). In a country with a written constitution, the Constitution is supreme, and the judiciary has extensive powers to interpret it.\n- **Unwritten Constitution:** An unwritten constitution is not compiled in a single codified text but is found in a series of historical charters, organic statutes, common law precedents, and political conventions (e.g., the British Constitution). In such a system, the **Parliament is supreme**, and the judiciary cannot declare an Act of Parliament unconstitutional.\n\n##### 2. Rigid vs. Flexible\nThis division is based on the ease or difficulty of amending the constitutional text.\n- **Rigid Constitution:** Requires a special, complex legislative process for its amendment (e.g., the US Constitution). In India, certain federal provisions require a special majority in Parliament plus ratification by half of the State Legislatures, embodying rigidity.\n- **Flexible Constitution:** Can be amended in the same manner as ordinary laws are passed, requiring only a simple majority in Parliament (e.g., the British Constitution).\n\nIndia's Constitution is famously described as **'a unique synthesis of rigidity and flexibility'**. Under **Article 368**, some provisions can be amended by a simple majority (highly flexible), some by a special majority (moderately rigid), and others require state ratification (rigid).\n\n---\n\n###### Table 3.1: Written vs Unwritten Constitutions\n| Feature | Written Constitution (e.g. US, India) | Unwritten Constitution (e.g. United Kingdom) |\n|---|---|---|\n| **Codification** | Systematically written in a single unified text | Divided across multiple statutes, conventions, rulings |\n| **Sovereignty** | The Constitution is supreme | The Parliament is sovereign/supreme |\n| **Judiciary Power** | Deep judicial review; court can strike down legislation | Courts cannot veto/void Acts of Parliament |\n| **Origin** | Created by a constituent assembly at a specific epoch | Evolves organically over centuries of political practice |",
        key_concepts: [
          {
            concept: "Written vs Unwritten Constitutions",
            explanation: "Written constitutions are supreme and codified by a special assembly (India, USA). Unwritten constitutions are uncodified, rely on statutes and conventions, and make Parliament supreme (UK).",
            exam_angle: "UPSC tests on Parliamentary sovereignty. Parliament is sovereign in the UK, but the Constitution is supreme in India and the USA."
          },
          {
            concept: "Rigidity vs Flexibility (Article 368)",
            explanation: "Rigid requires special amendment procedures (USA). Flexible can be amended like ordinary laws (UK). India synthesizes both under Article 368.",
            exam_angle: "Indian Constitution is neither fully rigid nor fully flexible. Remember that amendments under Article 368 require special majorities, but some ordinary articles are amended simply outside Article 368."
          }
        ],
        pyq_ids: [],
        mains_questions: [
          {
            question: "Critically evaluate the claim that the Indian Constitution is a unique synthesis of rigidity and flexibility. Support your answer with constitutional provisions. (250 words)",
            answer_skeleton: {
              intro: "An amendment mechanism defines a constitution's position on the rigidity-flexibility spectrum. Article 368 represents India's balanced approach.",
              body_points: [
                "Elements of Flexibility: Admission of new states (Article 2/3) or creation of legislative councils (Article 169) require only a simple majority outside Article 368.",
                "Elements of Rigidity: Amendments affecting federal structures (e.g., Article 54, GST under Article 279A) require a special majority of Parliament plus ratification by half of state legislatures.",
                "Consensual Special Majority: General amendments require a 2/3 majority of those present and voting and a majority of total membership, ensuring majoritarianism alone cannot deface the core ideals."
              ],
              conclusion: "This balance prevents both revolutionary breaks and majoritarian over-reach, preserving stability."
            }
          }
        ],
        socratic_questions: [
          "If unwritten constitutions are flexible, does that make them inherently more prone to slide into dictatorship than written ones?",
          "How did the basic structure doctrine introduce absolute rigidity over certain features of our constitution?"
        ],
        feynman_prompts: [
          "Explain why India chose to have a written constitution instead of following the unwritten parliamentary supremacy model of Great Britain."
        ],
        ca_angles: [
          "Amendment arguments regarding federal fiscal relations, GST Council, and state rights."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "Constitutional Types",
            type: "comparison",
            content: "Two key classification poles:\n\nForm:\n• Written (US, India) -> Supreme Document\n• Unwritten (UK) -> Supreme Parliament\n\nAmendment Ease:\n• Rigid (US) -> Special ratification\n• Flexible (UK) -> Ordinary laws\n• Hybrid (India) -> Synthesized balance"
          }
        ]
      }
    ]
  },
  {
    id: "ch-pol-18",
    folderId: "f-polity",
    title: "Chapter 18 — The President",
    description: "Deconstructs presidential authority, electoral systems, pardoning powers, and emergency power systems.",
    subject: "Polity",
    createdAt: new Date().toISOString(),
    source: "M. Laxmikanth (8th Edition)",
    metadata: {
      book: "Indian Polity by M. Laxmikanth (8th Edition)",
      chapter_number: 18,
      chapter_title: "The President",
      part: "Part V — The Union",
      articles: "Articles 52–78",
      subject: "Indian Polity",
      generated: "2026-06-20"
    },
    chapter_intro: "Articles 52 to 78 in Part V of the Constitution deal with the Union executive. The Union executive consists of the President, the Vice-President, the Prime Minister, the council of ministers and the attorney general of India. The President is the head of the Indian State. He/she is the first citizen of India and acts as the symbol of unity, integrity and solidarity of the nation.",
    chapter_background: "**A**rticles 52 to 78 in Part V of the Constitution deal with the Union executive.\n\nThe Union executive consists of the President, the Vice-President, the Prime Minister, the council of ministers and the attorney general of India.\n\nThe President is the head of the Indian State. He/she is the first citizen of India and acts as the symbol of unity, integrity and solidarity of the nation.",
    important_articles: [
      { article: "52", subject: "The President of India" },
      { article: "53", subject: "Executive power of the Union vested in President" },
      { article: "54", subject: "Election of President — Electoral College" },
      { article: "55", subject: "Manner of election — STV, proportional representation" },
      { article: "56", subject: "Term of office — 5 years" },
      { article: "57", subject: "Eligibility for re-election — unlimited" },
      { article: "58", subject: "Qualifications for Presidential election" },
      { article: "59", subject: "Conditions of President's office" },
      { article: "60", subject: "Oath or affirmation by President" },
      { article: "61", subject: "Procedure for impeachment — 2/3 of total membership" },
      { article: "62", subject: "Time for election to fill Presidential vacancy" },
      { article: "72", subject: "Pardoning power — pardon, commute, remit, respite, reprieve" },
      { article: "74", subject: "Council of Ministers to aid and advise — advice binding" },
      { article: "111", subject: "Assent to bills — three veto options" },
      { article: "123", subject: "Power to promulgate ordinances during Parliament recess" }
    ],
    topics: [
      {
        id: "t01",
        title: "Election of the President",
        order: 1,
        full_text: "The President is elected not directly by the people but by members of electoral college consisting of:\n• the elected members of both the Houses of Parliament;\n• the elected members of the legislative assemblies of the states; and\n• the elected members of the legislative assemblies of the Union Territories of Delhi and Puducherry.\n\nThus, the nominated members of both the Houses of Parliament, the nominated members of the state legislative assemblies, the members (both elected and nominated) of the state legislative councils (in case of the bicameral legislature) and the nominated members of the Legislative Assembly of Puducherry do not participate in the election of the President.\n\nThe 104th Constitutional Amendment Act of 2019 has discontinued the provision of special representation of the Anglo-Indian community in the Lok Sabha and State Legislative Assemblies by nomination.\n\nFurther, where an assembly is dissolved, the members cease to be qualified to vote in the presidential election.\n\nTo achieve uniformity in the scale of representation of different states as well as parity between the states as a whole and the Union, the number of votes is determined as follows:\n• MLA Vote Value = (State Population / Total Elected MLAs) / 1000\n• MP Vote Value = Total value of votes of all MLAs / Total elected members of LS + RS.\n\nThe President's election is held in accordance with the system of proportional representation by means of the single transferable vote and the voting is by secret ballot.",
        key_concepts: [
          {
            concept: "Electoral College — Who is IN",
            explanation: "The Electoral College consists of: (1) elected members of both Houses of Parliament, (2) elected members of State Legislative Assemblies, and (3) elected members of Delhi and Puducherry assemblies.",
            article: "Article 54",
            exam_angle: "UPSC frequently asks who is EXCLUDED — know the negative list as well as the positive."
          },
          {
            concept: "Electoral College — Who is OUT (Excluded)",
            explanation: "Excluded: (1) Nominated members of Parliament, (2) Nominated members of State Assemblies, (3) Members (both elected/nominated) of State Legislative Councils (upper houses), (4) Members of dissolved assemblies.",
            article: "Article 54",
            exam_angle: "State Legislative Council members do NOT vote — this is a classic UPSC trap."
          }
        ],
        pyq_ids: ["PYQ_PRES_001", "PYQ_PRES_002"],
        mains_questions: [
          {
            question: "Examine the rationale behind the indirect election of the President of India and evaluate whether it adequately ensures the representative character of the office. (250 words)",
            answer_skeleton: {
              intro: "Introduce constitutional basis: Articles 54–55 establish an Electoral College mechanism rather than direct popular election. State the core rationale.",
              body_points: [
                "Reason 1: Parliamentary system harmony — A directly elected President would demand real executive powers, which contradicts the Prime Ministerial real authority.",
                "Reason 2: Practicality & Cost — Direct election for a ceremonial head across a massive electorate is extremely expensive and logistically wasteful.",
                "Reason 3: Federalism — Including state MLAs guarantees the President represents the Union and the States equally, rather than being a single party's choice."
              ],
              conclusion: "The indirect election is constitutionally consistent and federally sound."
            }
          }
        ],
        socratic_questions: [
          "If the President is only a ceremonial head, why does the electoral college mechanism matter so much?",
          "The 1971 Census is used for MLA vote value calculation even today. What are the political implications of this freeze?"
        ],
        feynman_prompts: [
          "Explain to a friend who knows nothing about Indian Polity why we don't let ordinary people vote directly for the President of India."
        ],
        ca_angles: [
          "2022 Presidential election: Droupadi Murmu elected as India's first tribal President with 64% of electoral college votes.",
          "104th Constitutional Amendment (2019) ending Anglo-Indian nomination."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "Who Elects the President?",
            type: "concept",
            content: "The President is NOT elected by the people directly.\n\nThe Electoral College votes — made up of:\n• Elected MPs of Lok Sabha + Rajya Sabha\n• Elected MLAs of all State Legislatures\n• Elected MLAs of Delhi and Puducherry\n\nNominated members, MLCs, and dissolved assembly members are EXCLUDED."
          },
          {
            slide_number: 2,
            title: "MLA Vote Value Formula",
            type: "formula",
            content: "MLA Vote Value =\nPopulation of State (1971 Census)\n÷ (Total Elected MLAs × 1000)\n\nKey facts:\n• 1971 Census frozen by 84th Amendment (2001)\n• Stays frozen until post-2026 Census is published"
          }
        ],
        section_heading: "ELECTION OF THE PRESIDENT"
      },
      {
        id: "t02",
        title: "Qualifications, Oath and Conditions of Office",
        order: 2,
        full_text: "To be eligible for election as President, a person should:\n• be a citizen of India;\n• have completed 35 years of age;\n• be qualified for election as a member of the Lok Sabha;\n• not hold any office of profit.\n\nThe nomination of a candidate must be subscribed by at least 50 electors as proposers and 50 electors as seconders. Security deposit is ₹15,000 in RBI, forfeited if the candidate fails to secure 1/6th of the votes polled.\n\nThe President swears to faithfully execute the office, preserve, protect and defend the Constitution and the law, and devote himself/herself to the service and well-being of the people of India. The oath is administered by the Chief Justice of India.\n\nThe President enjoys absolute personal immunity from legal liability for official acts, complete immunity from criminal proceedings, and civil proceedings only after 2 months' notice.",
        key_concepts: [
          {
            concept: "Qualifications for Presidential Election (Article 58)",
            explanation: "Requires Indian citizenship, 35+ age, Lok Sabha eligibility, and no office of profit. Exceptions: sitting President, VP, Governors, or Union/State Ministers.",
            article: "Article 58",
            exam_angle: "The office-of-profit exception is frequently tested. Memorise the list."
          },
          {
            concept: "Presidential Immunities (Article 361)",
            explanation: "Personal immunity for official acts. Criminal proceedings completely barred. Civil proceedings permitted only after 2 months' written notice.",
            article: "Article 361",
            exam_angle: "Criminal immunity is absolute during term; civil immunity requires 2-month notice."
          }
        ],
        pyq_ids: ["PYQ_PRES_002"],
        mains_questions: [
          {
            question: "Discuss the constitutional immunities enjoyed by the President of India. Are these immunities absolute? (150 words)",
            answer_skeleton: {
              intro: "Article 361 grants special immunities to the President to enable independent functioning.",
              body_points: [
                "Criminal immunity is absolute during term.",
                "Civil immunity is conditional on 2 months' notice.",
                "Official acts are immune, but judicial review can check decisions for malafide."
              ],
              conclusion: "Wide but not unlimited protection under the rule of law."
            }
          }
        ],
        socratic_questions: [
          "Is absolute criminal immunity for personal acts during the term justified in a democracy?"
        ],
        feynman_prompts: [
          "Explain the oath of the President — what is the President actually promising, and to whom?"
        ],
        ca_angles: [
          "Office of profit debates and recent disqualifications of legislators."
        ],
        lesson_slides: [
          {
            slide_number: 1,
            title: "Qualifications (Article 58)",
            type: "list",
            content: "Must satisfy ALL:\n• Indian Citizen\n• 35+ years old\n• Lok Sabha eligible\n• No Office of Profit (exempt: President, VP, Gov, Ministers)"
          }
        ],
        section_heading: "QUALIFICATIONS, OATH AND CONDITIONS"
      }
    ]
  }
];

const parsed = segmentTextbookMarkdown(laxmikanthMarkdown, 'f-polity', 'Polity');
const generated = loadAll95Chapters("f-polity");

// Build DEFAULT_CHAPTERS by merging parsed and hand-crafted ones over the skeletal generated chapters
export const DEFAULT_CHAPTERS: Chapter[] = generated.chapters.map(genCh => {
  const parsedMatch = parsed.chapters.find(pc => pc.metadata?.chapter_number === genCh.metadata?.chapter_number);
  if (parsedMatch) {
    const oldId = parsedMatch.id;
    // Retain stable ID & stable folder mapping
    parsedMatch.id = genCh.id;
    parsedMatch.folderId = genCh.folderId;
    
    // Update the topic chapter IDs and global parsed flashcards chapterId to map correctly
    parsed.flashcards.forEach(fc => {
      if (fc.chapterId === oldId) {
        fc.chapterId = genCh.id;
      }
    });
    
    return parsedMatch;
  }
  const match = HAND_CRAFTED_CHAPTERS.find(hc => hc.metadata.chapter_number === genCh.metadata.chapter_number);
  return match ? match : genCh;
});

export const DEFAULT_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-01',
    chapterId: 'ch-pol-18',
    front: 'Which Constitutional Amendment added the terms "Socialist", "Secular", and "Integrity" to the Preamble?',
    back: 'The 42nd Constitutional Amendment Act, passed in 1976 during the Emergency.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-02',
    chapterId: 'ch-pol-18',
    front: 'What is the key difference between "Equality Before Law" and "Equal Protection of Laws" in Article 14?',
    back: '"Equality Before Law" (British origin) is a negative concept indicating the absence of special privileges. "Equal Protection of Laws" (American origin) is a positive concept requiring equal treatment under equal circumstances, allowing for reasonable classification.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-03',
    chapterId: 'ch-pol-01',
    front: 'Who was the first Governor-General of Bengal, created by the Regulating Act of 1773?',
    back: 'Lord Warren Hastings.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-04',
    chapterId: 'ch-pol-01',
    front: 'Which Act designated the British possession territories in India as such for the first time?',
    back: "Pitt's India Act of 1784.",
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-05',
    chapterId: 'ch-pol-01',
    front: 'Who was designated the first Governor-General of India under the Charter Act of 1833?',
    back: 'Lord William Bentinck.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-06',
    chapterId: 'ch-pol-01',
    front: 'Which Act established a separate Central Legislative Council, or "mini-Parliament"?',
    back: 'The Charter Act of 1853.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-07',
    chapterId: 'ch-pol-01',
    front: 'Who became the first Viceroy of India under the Government of India Act of 1858?',
    back: 'Lord Canning.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-08',
    chapterId: 'ch-pol-01',
    front: 'Which Reforms introduced separate electorates for Muslims, legalising communalism?',
    back: 'Morley-Minto Reforms (Indian Councils Act of 1909), headed by Lord Morley (Secretary of State) and Lord Minto (Viceroy).',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-09',
    chapterId: 'ch-pol-01',
    front: 'Which dual governance system split provincial subjects into Transferred and Reserved categories?',
    back: 'Provincial Dyarchy, introduced by the Government of India Act of 1919 (Montagu-Chelmsford Reforms).',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-10',
    chapterId: 'ch-pol-01',
    front: 'Which landmark Act proposed an All-India Federation and replaced provincial dyarchy with provincial autonomy?',
    back: 'The Government of India Act of 1935.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-11',
    chapterId: 'ch-pol-02',
    front: 'Who put forward the idea of a Constituent Assembly for India for the first time in 1934?',
    back: 'M.N. Roy, a pioneer of the communist movement in India.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-12',
    chapterId: 'ch-pol-02',
    front: 'Under which British Plan was the Constituent Assembly of India formally established in November 1946?',
    back: 'The Cabinet Mission Plan of 1946.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-13',
    chapterId: 'ch-pol-02',
    front: 'Who was elected temporary Interim President of the Constituent Assembly during its first session on Dec 9, 1946?',
    back: 'Dr. Sachchidanand Sinha, as the oldest member, following French assembly practice.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-14',
    chapterId: 'ch-pol-02',
    front: 'Who moved the historic "Objectives Resolution" on Dec 13, 1946, which later became the Preamble?',
    back: 'Jawaharlal Nehru.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-15',
    chapterId: 'ch-pol-02',
    front: 'Name the members of the drafting committee under the chairmanship of Dr. B.R. Ambedkar.',
    back: 'Ambedkar, Ayyangar, Ayyar, Munshi, Saadullah, N. Madhava Rau (replaced B.L. Mitter), T.T. Krishnamachari (replaced D.P. Khaitan).',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-16',
    chapterId: 'ch-pol-03',
    front: 'What is the political doctrine of "Constitutionalism"?',
    back: 'Constitutionalism is the principle of limited government. It dictates that government power is derived from and restricted by supreme codified law, protecting individual liberties from arbitrary rule.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  {
    id: 'fc-17',
    chapterId: 'ch-pol-03',
    front: 'How is sovereign power allocated differently in countries with Written versus Unwritten Constitutions?',
    back: 'In written systems (e.g. US, India), the Constitution is supreme. In unwritten systems (e.g. UK), the Parliament is supreme and sovereign.',
    subject: 'Polity',
    box: 1,
    nextReviewDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    streak: 0
  },
  ...generated.flashcards.filter(fc => {
    const hcNumbers = [1, 2, 3, 18];
    const chNumStr = fc.chapterId?.replace('ch-pol-', '');
    const num = chNumStr ? parseInt(chNumStr, 10) : null;
    
    const parsedNumbers = parsed.chapters.map(pc => pc.metadata?.chapter_number).filter(Boolean) as number[];
    const allExcludeNumbers = [...hcNumbers, ...parsedNumbers];
    
    return num && !allExcludeNumbers.includes(num);
  }),
  ...parsed.flashcards
];
