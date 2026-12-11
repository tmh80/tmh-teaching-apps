/* ==========================================================================
   Case File: The Poisoned River — Case Files & Teacher Sections Registry
   Exposes window.RIV.registry
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  function getChapters() {
    return RIV.chapters.slice().sort((a, b) => a.num - b.num);
  }

  function getChapter(num) {
    return RIV.chapters.find(c => Number(c.num) === Number(num)) || null;
  }

  function getSections() {
    const secs = getChapters().map(ch => ({
      id: ch.id,
      num: ch.num,
      title: ch.sideFile ? `Side File: ${ch.title}` : `Chapter ${ch.num}: ${ch.title}`,
      minutes: ch.minutes || 25,
      goal: ch.goal,
      vocab: ch.vocab || [],
      steps: ch.stepsList || ['Science', 'Case File', 'Solve', 'Check'],
      questions: ch.questions || [],
      cerItems: ch.cerItems || [],
      articleItems: ch.articleItems || [],
      getExtraBlocks: ch.getExtraBlocks || null
    }));
    if (RIV.openLab && typeof RIV.openLab.getBuildSections === 'function') {
      secs.push(...RIV.openLab.getBuildSections());
    }
    return secs;
  }

  RIV.registry = { getChapters, getChapter, getSections };
})(window);
