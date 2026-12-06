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
const commandBtns = document.querySelectorAll('.command-btn'); //
const runAgentBtn = document.getElementById('run-agent-btn'); //
const terminalScreen = document.getElementById('terminal-screen'); //
const promptInput = document.getElementById('user-prompt'); //

let currentSkill = 'web-integrator'; //

// Changement de bouton actif (sélection de skill)
commandBtns.forEach(btn => { //
  btn.addEventListener('click', () => { //
    commandBtns.forEach(b => b.classList.remove('active')); //
    btn.classList.add('active'); //
    currentSkill = btn.getAttribute('data-skill'); //
  }); //
}); //

// Écriture d'une ligne dans le terminal avec un effet de frappe (Streaming)
function appendTerminalLog(type, text) { //
  return new Promise((resolve) => { //
    const line = document.createElement('div'); //
    line.className = `log-line ${type}`; //
    terminalScreen.appendChild(line); //
    
    let index = 0; //
    const speed = type === 'agent' ? 25 : 15; //

    function typeWriter() { //
      if (index < text.length) { //
        line.innerText += text.charAt(index); //
        index++; //
        terminalScreen.scrollTop = terminalScreen.scrollHeight; //
        setTimeout(typeWriter, speed); //
      } else { //
        resolve(); //
      } //
    } //
    typeWriter(); //
  }); //
} //

// Déclenchement asynchrone du flux API avec gestion du streaming en cascade
runAgentBtn.addEventListener('click', async () => { //
  const promptValue = promptInput.value.trim(); //
  
  if (!promptValue) { //
    await appendTerminalLog('error', '[ERREUR] Veuillez renseigner une instruction pour guider l\'agent.'); //
    return; //
  } //

  runAgentBtn.disabled = true; //
  runAgentBtn.style.background = '#7a6555'; //
  runAgentBtn.innerText = 'Appel API Mistral...'; //

  await appendTerminalLog('system', `\n[POST] https://mistral.ai (Skill: /${currentSkill})`); //
  await new Promise(resolve => setTimeout(resolve, 600)); //

  await appendTerminalLog('thought', `[Orchestrator] Connexion sécurisée établie. Chargement des règles système.`); //
  await appendTerminalLog('thought', `[Orchestrator] Application de la charte du portfolio (Font: Montserrat).`); //
  await new Promise(resolve => setTimeout(resolve, 400)); //

  await appendTerminalLog('agent', `[Agent-UX] Diagnostic de l'instruction utilisateur : "${promptValue}"`); //
  await new Promise(resolve => setTimeout(resolve, 400)); //

  if (currentSkill === 'web-integrator') { //
    await appendTerminalLog('agent', `[Agent-Dev] Succès. Code Vanilla généré : structure sémantique stable et responsive.`); //
  } else { //
    await appendTerminalLog('agent', `[Agent-Dev] Succès. Audit structurel d'UI effectué. Aucun conflit détecté.`); //
  } //

  await appendTerminalLog('system', `[STATUS] 200 OK — Flux d'agent complété.`); //
  
  runAgentBtn.disabled = false; //
  runAgentBtn.style.background = '#3d2c22'; //
  runAgentBtn.innerText = 'Déclencher le Workflow'; //
  promptInput.value = ''; //
});

// Écouteur pour vider le contenu du terminal
document.getElementById('clear-terminal-btn').addEventListener('click', () => {
  terminalScreen.innerHTML = '<div class="log-line system">[SYSTEM] Console réinitialisée. Prêt.</div>';
});
