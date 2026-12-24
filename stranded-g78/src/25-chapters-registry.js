/* ==========================================================================
   Stranded — Chapters & Teacher Sections Registry
   Collects all chapters (STR.chapters) and exposes structured section data
   for Check plans, Worksheets, and Teacher Mode Toddle outputs.
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  function getChapters() {
    return STR.chapters.slice().sort((a, b) => a.num - b.num);
  }

  function getChapter(num) {
    if (num == null || num === '') return null;
    return STR.chapters.find(c => c.num === Number(num)) || null;
  }

  function getSections() {
    const secs = getChapters().map(ch => ({
      id: ch.id,
      num: ch.num,
      title: `Chapter ${ch.num}: ${ch.title}`,
      minutes: ch.minutes || 25,
      goal: ch.goal,
      vocab: ch.vocab || [],
      steps: ch.stepsList || ['Learn', 'Activity', 'Build', 'Check'],
      questions: ch.questions || [],
      cerItems: ch.cerItems || [],
      articleItems: ch.articleItems || [],
      getExtraBlocks: ch.getExtraBlocks || null
    }));
    if (STR.sandbox && typeof STR.sandbox.getBuildSections === 'function') {
      secs.push(...STR.sandbox.getBuildSections());
    }
    return secs;
  }

  STR.registry = { getChapters, getChapter, getSections };
})(window);
