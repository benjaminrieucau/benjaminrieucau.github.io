// Menu mobile rétractable
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  burger.textContent = open ? '✕' : '☰';
});

// Ferme le menu quand on clique sur un lien (mobile)
menu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.textContent = '☰';
  });
});

// ===== LOGIQUE DU LABORATOIRE IA (SIMULATION API MISTRAL AI) =====
const commandBtns = document.querySelectorAll('.command-btn');
const runAgentBtn = document.getElementById('run-agent-btn');
const terminalScreen = document.getElementById('terminal-screen');
const promptInput = document.getElementById('user-prompt');

let currentSkill = 'web-integrator';

// Changement de bouton actif (sélection de skill)
commandBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    commandBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSkill = btn.getAttribute('data-skill');
  });
});

// Écriture d'une ligne dans le terminal
function appendTerminalLog(type, text) {
  const line = document.createElement('div');
  line.className = `log-line ${type}`;
  line.innerText = text;
  terminalScreen.appendChild(line);
  terminalScreen.scrollTop = terminalScreen.scrollHeight; // Scroll automatique
}

// Déclenchement asynchrone simulé du flux API
runAgentBtn.addEventListener('click', async () => {
  const promptValue = promptInput.value.trim();
  
  if (!promptValue) {
    appendTerminalLog('error', '[ERREUR] Veuillez renseigner une instruction pour guider l\'agent.');
    return;
  }

  // Verrouillage du bouton pendant la simulation d'appel réseau
  runAgentBtn.disabled = true;
  runAgentBtn.style.background = '#7a6555';
  runAgentBtn.innerText = 'Appel API Mistral...';

  appendTerminalLog('system', `\n[POST] https://mistral.ai (Skill: /${currentSkill})`);
  
  // Étape 1 : Latence réseau / Handshake
  await new Promise(resolve => setTimeout(resolve, 800));
  appendTerminalLog('thought', `[Orchestrator] Connexion sécurisée établie. Chargement des règles système.`);
  appendTerminalLog('thought', `[Orchestrator] Application de la charte du portfolio (Font: Montserrat).`);

  // Étape 2 : Traitement cognitif de l'agent
  await new Promise(resolve => setTimeout(resolve, 1400));
  appendTerminalLog('agent', `[Agent-UX] Diagnostic de l'instruction utilisateur : "${promptValue}"`);
  
  // Étape 3 : Stream de la réponse
  await new Promise(resolve => setTimeout(resolve, 1000));
  if (currentSkill === 'web-integrator') {
    appendTerminalLog('agent', `[Agent-Dev] Succès. Code Vanilla généré : structure sémantique stable et responsive.`);
  } else {
    appendTerminalLog('agent', `[Agent-Dev] Succès. Audit structurel d'UI effectué. Aucun conflit détecté.`);
  }

  appendTerminalLog('system', `[STATUS] 200 OK — Flux d'agent complété.`);
  
  // Libération des contrôles
  runAgentBtn.disabled = false;
  runAgentBtn.style.background = '#3d2c22';
  runAgentBtn.innerText = 'Déclencher le Workflow';
  promptInput.value = ''; // Reset input
});
