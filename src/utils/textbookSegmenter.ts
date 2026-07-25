import { Chapter, Topic, Flashcard } from '../types';

/**
 * Robust Client-Side Markdown Textbook Segmenter & Parser
 * Automatically splits a single massive textbook file (.md, .txt) into Chapters and Topics.
 * Keeps tables, headings, subheadings, and footnotes intact inside the 'full_text' of each topic.
 */
export function segmentTextbookMarkdown(markdownText: string, targetFolderId: string, folderSubject: string): { chapters: Chapter[]; flashcards: Flashcard[] } {
  const lines = markdownText.split(/\r?\n/);
  const chapters: Chapter[] = [];
  const allFlashcards: Flashcard[] = [];

  let currentChapter: Partial<Chapter> | null = null;
  let currentTopic: Partial<Topic> | null = null;
  
  let chapterIntroLines: string[] = [];
  let topicLines: string[] = [];
  let currentTopicOrder = 1;

  // Finalizer helper for the active topic
  const finalizeCurrentTopic = () => {
    if (currentChapter && currentTopic) {
      const fullText = topicLines.join('\n').trim();
      currentTopic.full_text = fullText;

      // Extract a few key concepts from the content if none exist
      if (!currentTopic.key_concepts || currentTopic.key_concepts.length === 0) {
        // Find main headings inside topic text for automatic key concepts
        const keyHeadings = fullText
          .split('\n')
          .filter(l => l.startsWith('###') || l.startsWith('####'))
          .map(l => l.replace(/^#+\s*/, '').trim())
          .slice(0, 3);

        const concepts = keyHeadings.map((h, hIdx) => ({
          concept: h,
          explanation: `Study focus on ${h} in relation to the chapter theme.`,
          exam_angle: `High yield conceptual area under UPSC GS Paper II.`
        }));

        if (concepts.length === 0) {
          concepts.push({
            concept: currentTopic.title || "Core Concepts",
            explanation: `Verbatim textbook content on "${currentTopic.title}".`,
            exam_angle: `Focus on constitutional provisions, rulings, and tables.`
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

      // Ensure slides exist
      if (!currentTopic.lesson_slides || currentTopic.lesson_slides.length === 0) {
        currentTopic.lesson_slides = [
          {
            slide_number: 1,
            title: currentTopic.title || "Introduction",
            type: "Key Concept",
            content: fullText.substring(0, 300) + (fullText.length > 300 ? '...' : '')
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
      currentChapter.chapter_intro = chapterIntroLines.join('\n').trim();
      currentChapter.chapter_background = currentChapter.chapter_intro;
      chapters.push(currentChapter as Chapter);
    }
    currentChapter = null;
    chapterIntroLines = [];
    currentTopicOrder = 1;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const cleanLine = line.trim();

    // Check for Chapter Header, e.g. "# Chapter 1: Historical Background", "### **CHAPTER 4: Salient Features**", or "# Historical Background"
    const chapterMatch = line.match(/^\s*(?:#+)?\s*(?:\*\*)?\s*(?:Chapter|CHAPTER|Ch\.?)\s+(\d+)\s*[:\-\u2013]?\s*(.*?)(?:\*\*)?$/i);
    const numericMatch = !chapterMatch ? line.match(/^\s*#\s*(\d+)\.?\s*(.*)$/i) : null;
    const fallbackMatch = !chapterMatch && !numericMatch ? line.match(/^\s*#\s+(.*)$/i) : null;

    if (chapterMatch || numericMatch || fallbackMatch) {
      finalizeCurrentChapter();

      let chNum = chapters.length + 1;
      let chTitle = "";

      if (chapterMatch) {
        chNum = parseInt(chapterMatch[1], 10);
        chTitle = chapterMatch[2] ? chapterMatch[2].trim() : `Chapter ${chNum}`;
      } else if (numericMatch) {
        chNum = parseInt(numericMatch[1], 10);
        chTitle = numericMatch[2] ? numericMatch[2].trim() : `Chapter ${chNum}`;
      } else if (fallbackMatch) {
        chTitle = fallbackMatch[1].trim();
      }

      // Clean up markdown notations like **bold** or _italics_ around the chapter title
      chTitle = chTitle.replace(/^[\s*_*~*]+|[\s*_*~*]+$/g, '').trim();

      const chId = `ch-seg-${chNum}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

      currentChapter = {
        id: chId,
        folderId: targetFolderId,
        title: `Chapter ${chNum} \u2014 ${chTitle}`,
        description: `Textbook contents for Chapter ${chNum}: ${chTitle}`,
        subject: folderSubject,
        createdAt: new Date().toISOString(),
        source: "Verbatim Textbook Import",
        metadata: {
          book: "Imported Textbook",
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

    // Check for Topic Header inside chapter, e.g. "## The Company Rule (1773–1858)"
    const topicMatch = line.match(/^##\s+(.*)$/);
    if (topicMatch && currentChapter) {
      finalizeCurrentTopic();

      let topicTitle = topicMatch[1].trim();
      // Clean up markdown bold/italics
      topicTitle = topicTitle.replace(/^[\s*_*~*]+|[\s*_*~*]+$/g, '').trim();

      const topicId = `t-seg-${currentTopicOrder}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

      currentTopic = {
        id: topicId,
        title: topicTitle,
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

      // Also append the title to content so it formats elegantly
      topicLines.push(line);
      continue;
    }

    // Accumulate lines
    if (currentTopic) {
      topicLines.push(line);
    } else if (currentChapter) {
      // Accumulate into chapter introduction until the first topic (##) is reached
      chapterIntroLines.push(line);
    }
  }

  // Finalize last elements
  finalizeCurrentChapter();

  // Extract Flashcards for global Leitner deck
  chapters.forEach((ch) => {
    (ch.topics || []).forEach((topic) => {
      if (topic.flashcards && Array.isArray(topic.flashcards)) {
        topic.flashcards.forEach((tf, tfIdx) => {
          allFlashcards.push({
            id: `fc-seg-${ch.id}-${topic.id}-${tfIdx}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            chapterId: ch.id,
            topicId: topic.id,
            chapterTitle: ch.title,
            topicTitle: topic.title,
            front: tf.front,
            back: tf.back,
            subject: ch.subject,
            box: 1,
            nextReviewDate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            streak: 0
          });
        });
      }
    });
  });

  return { chapters, flashcards: allFlashcards };
}
