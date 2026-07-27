import { Chapter, Topic, Flashcard } from '../types';

/**
 * Robust Client-Side Markdown Textbook Segmenter & Parser
 * Automatically splits a single massive or single-chapter textbook file (.md, .txt) into Chapters and Topics.
 * Keeps tables, headings, subheadings, and footnotes intact inside the 'full_text' of each topic.
 */
export function segmentTextbookMarkdown(
  markdownText: string, 
  targetFolderId: string, 
  folderSubject: string,
  fallbackDocumentTitle?: string
): { chapters: Chapter[]; flashcards: Flashcard[] } {
  const lines = markdownText.split(/\r?\n/);
  const chapters: Chapter[] = [];
  const allFlashcards: Flashcard[] = [];

  let currentChapter: Partial<Chapter> | null = null;
  let currentTopic: Partial<Topic> | null = null;
  
  let chapterIntroLines: string[] = [];
  let topicLines: string[] = [];
  let currentTopicOrder = 1;
  let autoChapterCount = 1;

  // Finalizer helper for the active topic
  const finalizeCurrentTopic = () => {
    if (currentChapter && currentTopic) {
      const fullText = topicLines.join('\n').trim();
      currentTopic.full_text = fullText;

      // Extract key concepts from topic content or sub-headings
      if (!currentTopic.key_concepts || currentTopic.key_concepts.length === 0) {
        const keyHeadings = fullText
          .split('\n')
          .filter(l => /^(#{3,6}|\*\*)/.test(l.trim()))
          .map(l => l.replace(/^#+\s*|\*+/g, '').trim())
          .filter(h => h.length > 3 && !/^(The features|Note|Table|In this Part|Footnotes)/i.test(h))
          .slice(0, 5);

        const concepts = keyHeadings.map((h) => ({
          concept: h,
          explanation: `Core provisions and conceptual details regarding ${h}.`,
          exam_angle: `High yield focus area for UPSC Civil Services Examination.`
        }));

        if (concepts.length === 0) {
          concepts.push({
            concept: currentTopic.title || "Core Provisions",
            explanation: fullText.substring(0, 250) + (fullText.length > 250 ? "..." : ""),
            exam_angle: `Focus on core provisions, principles, and key articles.`
          });
        }
        currentTopic.key_concepts = concepts;
      }

      // Generate initial Leitner flashcards for this topic
      if (!currentTopic.flashcards || currentTopic.flashcards.length === 0) {
        const concepts = currentTopic.key_concepts;
        currentTopic.flashcards = concepts.map(c => ({
          front: `State the primary provisions or core truth about: "${c.concept}"`,
          back: c.explanation
        }));
      }

      // Ensure slides exist for interactive reader
      if (!currentTopic.lesson_slides || currentTopic.lesson_slides.length === 0) {
        currentTopic.lesson_slides = [
          {
            slide_number: 1,
            title: currentTopic.title || "Overview",
            type: "Key Concept",
            content: fullText.substring(0, 400) + (fullText.length > 400 ? '...' : '')
          }
        ];
      }

      currentChapter.topics = currentChapter.topics || [];
      currentChapter.topics.push(currentTopic as Topic);
    }
    currentTopic = null;
    topicLines = [];
  };

  // Finalizer helper for the active chapter
  const finalizeCurrentChapter = () => {
    finalizeCurrentTopic();
    if (currentChapter) {
      const introText = chapterIntroLines.join('\n').trim();
      currentChapter.chapter_intro = introText;
      currentChapter.chapter_background = introText;

      currentChapter.topics = currentChapter.topics || [];

      // If introText is non-empty and no topics exist yet, create a default topic
      if (currentChapter.topics.length === 0) {
        const defaultTopic: Topic = {
          id: `t-seg-${currentChapter.metadata?.chapter_number || 1}-1-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          title: currentChapter.metadata?.chapter_title || "Chapter Content & Overview",
          order: 1,
          full_text: introText || "Full chapter text content.",
          key_concepts: [
            {
              concept: currentChapter.metadata?.chapter_title || "Overview",
              explanation: (introText || "Full chapter content.").substring(0, 250) + "...",
              exam_angle: "Core topic under UPSC GS Syllabus."
            }
          ],
          flashcards: [
            {
              front: `What are the core principles of ${currentChapter.metadata?.chapter_title}?`,
              back: `Review the chapter provisions and key concepts.`
            }
          ],
          lesson_slides: [
            {
              slide_number: 1,
              title: currentChapter.metadata?.chapter_title || "Overview",
              type: "Key Concept",
              content: (introText || "Chapter content.").substring(0, 400) + "..."
            }
          ]
        };
        currentChapter.topics.push(defaultTopic);
      } else if (introText.length > 50) {
        // Create an "Introduction & Background" topic if there is introductory text before the first subtopic
        const introTopic: Topic = {
          id: `t-seg-${currentChapter.metadata?.chapter_number || 1}-intro-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          title: "Introduction & Overview",
          order: 0,
          full_text: introText,
          key_concepts: [
            {
              concept: "Chapter Background",
              explanation: introText.substring(0, 250) + "...",
              exam_angle: "Contextual background for UPSC GS Syllabus."
            }
          ],
          flashcards: [],
          lesson_slides: [
            {
              slide_number: 1,
              title: "Introduction",
              type: "Overview",
              content: introText.substring(0, 400) + "..."
            }
          ]
        };
        currentChapter.topics.unshift(introTopic);
        // re-index topic orders
        currentChapter.topics.forEach((tp, idx) => {
          tp.order = idx + 1;
        });
      }

      chapters.push(currentChapter as Chapter);
    }
    currentChapter = null;
    chapterIntroLines = [];
    currentTopicOrder = 1;
  };

  const isExcludedHeader = (text: string) => {
    const clean = text.trim().toLowerCase();
    return (
      clean.startsWith('indian polity') ||
      clean.startsWith('table of contents') ||
      clean.startsWith('syllabus') ||
      clean.startsWith('about the author') ||
      clean.startsWith('preface') ||
      clean.startsWith('part-wise weightage') ||
      clean.startsWith('trend analysis') ||
      clean.startsWith('general guidelines') ||
      clean.startsWith('part i') ||
      clean.startsWith('part ii') ||
      clean.startsWith('part iii') ||
      clean.startsWith('part iv') ||
      clean.startsWith('part v') ||
      clean.startsWith('part vi') ||
      clean.startsWith('part vii') ||
      clean.startsWith('part viii') ||
      clean.startsWith('part ix') ||
      clean.startsWith('part x') ||
      clean.startsWith('part xi') ||
      clean.startsWith('part xii') ||
      clean.startsWith('in this part') ||
      clean.startsWith('practice question')
    );
  };

  const isChapterHeader = (line: string) => {
    const clean = line.trim();
    if (!clean) return null;

    // 1. Matches explicit "CHAPTER 1 Title" or "# CHAPTER 1 Title" or "## CHAPTER 1 Title"
    const chapterMatch = clean.match(/^(?:#+)?\s*(?:\*\*)?\s*(?:CHAPTER|Chapter|Ch\.?)\s+(\d+)\b\s*[:\-\u2013]?\s*(.*?)(?:\*\*)?$/i);
    if (chapterMatch) {
      const num = parseInt(chapterMatch[1], 10);
      const title = chapterMatch[2] ? chapterMatch[2].replace(/^[\s*_*~*]+|[\s*_*~*]+$/g, '').trim() : `Chapter ${num}`;
      return { num, title: title || `Chapter ${num}` };
    }

    // 2. Matches "# 1. Title" or "# 1 Title" (Level 1 Markdown heading starting with a number)
    const level1Numeric = clean.match(/^#\s+(\d+)\.\s+(.*)$/);
    if (level1Numeric) {
      const num = parseInt(level1Numeric[1], 10);
      const title = level1Numeric[2].replace(/^[\s*_*~*]+|[\s*_*~*]+$/g, '').trim();
      return { num, title };
    }

    // 3. Matches Level 1 Markdown heading "# Title" (e.g. "# Fundamental Rights", "# Preamble")
    const level1Header = clean.match(/^#\s+([^#].*)$/);
    if (level1Header) {
      const title = level1Header[1].replace(/^[\s*_*~*]+|[\s*_*~*]+$/g, '').trim();
      if (title && !isExcludedHeader(title)) {
        return { num: autoChapterCount++, title };
      }
    }

    return null;
  };

  const isTopicHeader = (line: string) => {
    const clean = line.trim();
    if (!clean) return null;

    if (isExcludedHeader(clean)) return null;

    // Matches Level 2, 3, 4, 5 Markdown headings (## Topic Title, ### Subtopic, ##### Section)
    const match = clean.match(/^(#{2,5})\s+(.*)$/);
    if (!match) return null;

    let titleText = match[2].trim();

    // Skip if it is actually a chapter header (e.g. "## CHAPTER 1")
    if (/^(?:CHAPTER|Chapter|Ch\.?)\s+\d+/i.test(titleText)) {
      return null;
    }

    // Skip minor inline sub-bullets like "###### *The features of this Act..."
    if (/^\*?The features of this/i.test(titleText) || /^\*?Note/i.test(titleText) || /^Table/i.test(titleText) || /^Footnotes/i.test(titleText)) {
      return null;
    }

    // Clean up markdown markers
    titleText = titleText.replace(/^[\s*_*~*]+|[\s*_*~*]+$/g, '').trim();
    if (!titleText || titleText.length < 2) return null;

    return titleText;
  };

  // Ensure an active chapter exists
  const ensureChapter = () => {
    if (!currentChapter) {
      const defaultTitle = fallbackDocumentTitle 
        ? fallbackDocumentTitle.replace(/\.[^/.]+$/, "") 
        : `Imported Chapter ${autoChapterCount}`;
      const chNum = autoChapterCount++;
      const chId = `ch-seg-${chNum}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

      currentChapter = {
        id: chId,
        folderId: targetFolderId,
        title: defaultTitle,
        description: `Textbook contents for ${defaultTitle}`,
        subject: folderSubject,
        createdAt: new Date().toISOString(),
        source: "Verbatim Textbook Import",
        metadata: {
          book: fallbackDocumentTitle || "Textbook Import",
          chapter_number: chNum,
          chapter_title: defaultTitle,
          part: "",
          articles: "",
          subject: folderSubject
        },
        topics: [],
        chapter_intro: "",
        chapter_background: "",
        important_articles: []
      };
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const chHeader = isChapterHeader(line);
    if (chHeader) {
      finalizeCurrentChapter();

      const chNum = chHeader.num;
      const chTitle = chHeader.title;
      const chId = `ch-seg-${chNum}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

      currentChapter = {
        id: chId,
        folderId: targetFolderId,
        title: chTitle.toLowerCase().includes('chapter') ? chTitle : `Chapter ${chNum} — ${chTitle}`,
        description: `Textbook contents for Chapter ${chNum}: ${chTitle}`,
        subject: folderSubject,
        createdAt: new Date().toISOString(),
        source: "Verbatim Textbook Import",
        metadata: {
          book: fallbackDocumentTitle || "Laxmikanth Indian Polity",
          chapter_number: chNum,
          chapter_title: chTitle,
          part: "",
          articles: "",
          subject: folderSubject
        },
        topics: [],
        chapter_intro: "",
        chapter_background: "",
        important_articles: []
      };

      continue;
    }

    const topHeader = isTopicHeader(line);
    if (topHeader) {
      ensureChapter();
      finalizeCurrentTopic();

      const topicId = `t-seg-${currentTopicOrder}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

      currentTopic = {
        id: topicId,
        title: topHeader,
        order: currentTopicOrder++,
        full_text: "",
        key_concepts: [],
        flashcards: [],
        pyq_ids: [],
        pyqs: [],
        mcqs: [],
        mains_questions: [],
        socratic_questions: [],
        feynman_prompts: [],
        ca_angles: [],
        formula_box: [],
        case_law: [],
        mnemonics: [],
        comparisons: [],
        timeline: [],
        see_also: [],
        pre_test_mcq_ids: [],
        lesson_slides: []
      };

      topicLines.push(line);
      continue;
    }

    // Accumulate content line
    if (currentTopic) {
      topicLines.push(line);
    } else {
      if (line.trim().length > 0) {
        ensureChapter();
      }
      if (currentChapter) {
        chapterIntroLines.push(line);
      }
    }
  }

  // Finalize last elements
  finalizeCurrentChapter();

  return { chapters, flashcards: [] };
}
