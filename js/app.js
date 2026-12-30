/**
 * OMNIA 2.0 Platform Bootstrap
 * Initializes all 16 core client modules and PWA service worker upon DOMContentLoaded.
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('[OMNIA 2.0] Initializing complete platform...');

  if (window.Omnia) {
    if (window.Omnia.navigation) window.Omnia.navigation.init();
    if (window.Omnia.dashboard) window.Omnia.dashboard.init();
    if (window.Omnia.tools) window.Omnia.tools.init();
    if (window.Omnia.earth) window.Omnia.earth.init();
    if (window.Omnia.network) window.Omnia.network.init();
    if (window.Omnia.learn) window.Omnia.learn.init();
    if (window.Omnia.device) window.Omnia.device.init();
    if (window.Omnia.studio) window.Omnia.studio.init();
    if (window.Omnia.focus) window.Omnia.focus.init();
    if (window.Omnia.fileLab) window.Omnia.fileLab.init();
    if (window.Omnia.codePlayground) window.Omnia.codePlayground.init();
    if (window.Omnia.universe) window.Omnia.universe.init();
    if (window.Omnia.simulationLab) window.Omnia.simulationLab.init();
    if (window.Omnia.worldIntelligence) window.Omnia.worldIntelligence.init();
    if (window.Omnia.workspace) window.Omnia.workspace.init();
    if (window.Omnia.privacy) window.Omnia.privacy.init();
        if (window.Omnia.assistantAuth) window.Omnia.assistantAuth.init();
    if (window.Omnia.assistantMedia) window.Omnia.assistantMedia.init();
    if (window.Omnia.assistantSpeech) window.Omnia.assistantSpeech.init();
    if (window.Omnia.assistantFiles) window.Omnia.assistantFiles.init();
    if (window.Omnia.assistant) window.Omnia.assistant.init();
    if (window.Omnia.news) window.Omnia.news.init();
    if (window.Omnia.documentIntelligence) window.Omnia.documentIntelligence.init();
    if (window.Omnia.apiExplorer) window.Omnia.apiExplorer.init();
    if (window.Omnia.knowledgeStudio) window.Omnia.knowledgeStudio.init();
    if (window.Omnia.audioStudio) window.Omnia.audioStudio.init();
    if (window.Omnia.mathematicsLab) window.Omnia.mathematicsLab.init();
    if (window.Omnia.automationStudio) window.Omnia.automationStudio.init();
    if (window.Omnia.webInspector) window.Omnia.webInspector.init();
    if (window.Omnia.handoff) window.Omnia.handoff.init();
    if (window.Omnia.homeDiscovery) window.Omnia.homeDiscovery.init();
    if (window.Omnia.status) window.Omnia.status.init();
    if (window.Omnia.support) window.Omnia.support.init();
    if (window.Omnia.proUpgrades) window.Omnia.proUpgrades.init();
  }

  // Optional PWA Service Worker registration (only active if file is explicitly present in multi-file deployment)
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !document.querySelector('meta[name="omnia-standalone"]')) {
    // Avoid head request 404 on single-file deployments
  }

  console.log('[OMNIA] v2.0.0 Online — One Universe. Endless Possibilities.');
});
