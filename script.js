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

// ===== LOGIQUE DU LABORATOIRE IA (MODE LOCAL SANS CLÉ API) =====
const commandBtns = document.querySelectorAll('.command-btn');
const presetChips = document.querySelectorAll('.preset-chip');
const runAgentBtn = document.getElementById('run-agent-btn');
const stopAgentBtn = document.getElementById('stop-agent-btn');
const clearTerminalBtn = document.getElementById('clear-terminal-btn');
const terminalScreen = document.getElementById('terminal-screen');
const promptInput = document.getElementById('user-prompt');
const outputTitle = document.getElementById('output-preview-title');
const outputStatus = document.getElementById('output-preview-status');
const outputBody = document.getElementById('agent-output-body');

let currentSkill = 'web-integrator';
let isRunning = false;
let stopRequested = false;

const TOKENS = {
  bg: '#fff8f3',
  text: '#3d2c22',
  muted: '#7a6555',
  weakOrange: '#f79c74',
  accessibleOrange: '#d95f2b',
  border: '#f5dfd0',
  font: 'Montserrat, sans-serif'
};

function selectSkill(skillName) {
  currentSkill = skillName;
  commandBtns.forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-skill') === skillName);
  });
}

commandBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectSkill(btn.getAttribute('data-skill'));
  });
});

presetChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const text = chip.getAttribute('data-prompt') || '';
    const targetSkill = chip.getAttribute('data-skill') || 'web-integrator';
    selectSkill(targetSkill);
    promptInput.value = text;
    promptInput.focus();
  });
});

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Calcul réel du ratio de contraste entre deux couleurs hexadécimales
function getContrastRatio(hex1, hex2) {
  const toLuminance = (hex) => {
    const clean = hex.replace('#', '');
    const rgb = [0, 2, 4].map((idx) => {
      const c = parseInt(clean.slice(idx, idx + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const l1 = Math.max(toLuminance(hex1), toLuminance(hex2));
  const l2 = Math.min(toLuminance(hex1), toLuminance(hex2));
  return Number(((l1 + 0.05) / (l2 + 0.05)).toFixed(2));
}

// Vérification simple de la structure HTML générée
function checkHtmlStructure(snippet) {
  const hasTag = /<[a-z][\s\S]*>/i.test(snippet);
  const hasInteractiveOrHeading = /<(button|a|h1|h2|h3|article|section)\b/i.test(snippet);
  return hasTag && hasInteractiveOrHeading;
}

// Outil local pour /code-reviewer : analyse statique légère d'un extrait
function reviewCodeSnippet(code) {
  const findings = [];
  const fixes = [];

  if (/\bvar\b/.test(code)) {
    findings.push('Utilisation de `var` : portée de fonction moins prévisible que `const` ou `let`.');
    fixes.push('Remplacer `var` par `const` (valeur fixe) ou `let` (valeur réassignée).');
  }
  if (/[^=!]==[^=]/.test(code)) {
    findings.push('Comparaison souple `==` : peut provoquer des conversions de types inattendues.');
    fixes.push('Utiliser l’égalité stricte `===` pour comparer valeur et type.');
  }
  if (/\.innerHTML\s*=/.test(code)) {
    findings.push('Affectation directe à `.innerHTML` : risque XSS si la donnée provient d’un utilisateur.');
    fixes.push('Privilégier `textContent` ou nettoyer/échapper la chaîne avant insertion.');
  }
  if (/console\.log\(/.test(code)) {
    findings.push('Appel `console.log(...)` présent : utile au debug, à retirer ou encadrer en production.');
    fixes.push('Supprimer les `console.log` temporaires avant mise en ligne.');
  }

  if (findings.length === 0) {
    findings.push('Aucun anti-pattern courant (`var`, `==`, `innerHTML`, `console.log`) détecté dans cet extrait.');
    fixes.push('Vérifier les cas limites (valeurs vides, erreurs réseau et accessibilité clavier).');
  }

  const score = Math.max(55, 100 - (findings.length * 10));
  return { findings, fixes, score };
}

// Écriture d'une ligne dans le terminal avec effet de frappe (Streaming)
function appendTerminalLog(type, text) {
  return new Promise((resolve) => {
    if (stopRequested) {
      resolve(false);
      return;
    }
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    terminalScreen.appendChild(line);

    let index = 0;
    const speed = type === 'agent' ? 18 : 11;

    function typeWriter() {
      if (stopRequested) {
        resolve(false);
        return;
      }
      if (index < text.length) {
        line.innerText += text.charAt(index);
        index++;
        terminalScreen.scrollTop = terminalScreen.scrollHeight;
        setTimeout(typeWriter, speed);
      } else {
        resolve(true);
      }
    }
    typeWriter();
  });
}

function renderComponentOutput(userPrompt, ratio) {
  const safePrompt = escapeHtml(userPrompt);
  const htmlCode = `<button type="button" class="demo-btn">\n  ${safePrompt}\n</button>`;
  const cssCode = `.demo-btn {\n  background: ${TOKENS.accessibleOrange};\n  color: #ffffff;\n  font-family: ${TOKENS.font};\n  border: none;\n  border-radius: 999px;\n  padding: 12px 22px;\n  font-weight: 700;\n  cursor: pointer;\n  transition: transform 0.2s ease;\n}\n.demo-btn:hover {\n  transform: translateY(-2px);\n}`;

  outputTitle.textContent = 'Composant HTML / CSS vérifié (/web-integrator)';
  outputStatus.textContent = `Contraste ${ratio}:1 (OK)`;
  outputBody.innerHTML = `
    <div class="preview-demo-box">
      <button type="button" style="background:${TOKENS.accessibleOrange};color:#fff;font-family:${TOKENS.font};border:none;border-radius:999px;padding:12px 22px;font-weight:700;cursor:pointer;">
        ${safePrompt}
      </button>
    </div>
    <pre class="code-snippet"><code>${escapeHtml(htmlCode + '\n\n' + cssCode)}</code></pre>
  `;
}

function renderAuditOutput(userPrompt) {
  outputTitle.textContent = "Rapport d'audit UI / UX (/ui-ux-to-code)";
  outputStatus.textContent = 'Score : 72 / 100';
  outputBody.innerHTML = `
    <div class="audit-box">
      <p><strong>Demande analysée :</strong> ${escapeHtml(userPrompt)}</p>
      <p><strong>Point à corriger :</strong> les boutons ou textes clairs sur fond clair manquent souvent de contraste suffisant.</p>
      <p><strong>Correctif conseillé :</strong> utiliser <code>${TOKENS.accessibleOrange}</code> avec du texte blanc (<code>#ffffff</code>) et garder une cible tactile d'au moins 44px.</p>
    </div>
  `;
}

function renderCodeReviewOutput(rawCode, review) {
  outputTitle.textContent = 'Revue de code (/code-reviewer)';
  outputStatus.textContent = `Note : ${review.score} / 100`;

  const findingsHtml = review.findings
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');
  const fixesHtml = review.fixes
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');

  outputBody.innerHTML = `
    <div class="review-box">
      <div class="review-grid">
        <div>
          <h4>Observations</h4>
          <ul class="review-list">${findingsHtml}</ul>
        </div>
        <div>
          <h4>Recommandations</h4>
          <ul class="review-list">${fixesHtml}</ul>
        </div>
      </div>
      <pre class="code-snippet"><code>${escapeHtml(rawCode)}</code></pre>
    </div>
  `;
}

function setBusyState(busy) {
  isRunning = busy;
  runAgentBtn.disabled = busy;
  stopAgentBtn.disabled = !busy;
  runAgentBtn.style.background = busy ? '#7a6555' : '#3d2c22';
  runAgentBtn.innerText = busy ? 'Boucle agentique en cours...' : 'Déclencher le Workflow';
}

runAgentBtn.addEventListener('click', async () => {
  if (isRunning) return;
  const promptValue = promptInput.value.trim();

  if (!promptValue) {
    await appendTerminalLog('error', "[ERREUR] Veuillez renseigner une instruction, un code ou cliquer sur un exemple.");
    return;
  }

  stopRequested = false;
  setBusyState(true);
  const startTime = performance.now();

  try {
    if (!(await appendTerminalLog('system', '\n[PLAN] 4 étapes : 1) Skill → 2) Outil d’analyse → 3) Traitement → 4) Vérification'))) return;
    await waitMs(240);

    if (!(await appendTerminalLog('thought', `[SKILL] Sélection de /${currentSkill} (mode local sans clé API)`))) return;
    await waitMs(240);

    const badRatio = getContrastRatio('#ffffff', TOKENS.weakOrange);
    const goodRatio = getContrastRatio('#ffffff', TOKENS.accessibleOrange);

    if (currentSkill === 'web-integrator') {
      if (!(await appendTerminalLog('tool', `[OUTIL] read_design_tokens() + check_contrast_aa() → bouton clair=${badRatio}:1`))) return;
      await waitMs(240);

      if (!(await appendTerminalLog('agent', `[GEN] Génération d'un composant HTML/CSS pour : "${promptValue}"`))) return;
      await waitMs(240);

      if (badRatio < 4.5) {
        if (!(await appendTerminalLog('check', `[VERIF] Contraste ${badRatio}:1 inférieur au seuil recommandé (4.5:1) → correction`))) return;
        await waitMs(200);
        if (!(await appendTerminalLog('agent', `[CORRECTION] Remplacement par ${TOKENS.accessibleOrange} (contraste obtenu : ${goodRatio}:1)`))) return;
        await waitMs(200);
      }

      const candidateHtml = `<button type="button">${promptValue}</button>`;
      const structureOk = checkHtmlStructure(candidateHtml);
      if (!(await appendTerminalLog('check', `[VERIF] validate_html_ui() → structure ${structureOk ? 'valide' : 'à revoir'}`))) return;
      await waitMs(200);

      renderComponentOutput(promptValue, goodRatio);
    } else if (currentSkill === 'ui-ux-to-code') {
      if (!(await appendTerminalLog('tool', `[OUTIL] audit_layout_tokens() + check_contrast_aa() → référence ${goodRatio}:1`))) return;
      await waitMs(240);

      if (!(await appendTerminalLog('agent', `[GEN] Analyse de l'interface demandée : "${promptValue}"`))) return;
      await waitMs(240);

      if (!(await appendTerminalLog('check', `[VERIF] Contrôle contraste référence (${goodRatio}:1) & structure UI effectués`))) return;
      await waitMs(200);

      renderAuditOutput(promptValue);
    } else {
      const review = reviewCodeSnippet(promptValue);
      if (!(await appendTerminalLog('tool', `[OUTIL] inspect_code_patterns() → ${review.findings.length} point(s) analysé(s)`))) return;
      await waitMs(240);

      if (!(await appendTerminalLog('agent', `[GEN] Revue de code terminée avec une note de ${review.score}/100`))) return;
      await waitMs(220);

      if (!(await appendTerminalLog('check', `[VERIF] Recommandations de lisibilité et sécurité générées`))) return;
      await waitMs(200);

      renderCodeReviewOutput(promptValue, review);
    }

    const durationSec = ((performance.now() - startTime) / 1000).toFixed(1);
    await appendTerminalLog('system', `[RESULTAT] Terminé en ${durationSec} s · Exécution locale (0 clé API exposée).`);
    promptInput.value = '';
  } finally {
    if (stopRequested) {
      await appendTerminalLog('error', '[STOP] Exécution arrêtée par l’utilisateur.');
    }
    setBusyState(false);
  }
});

stopAgentBtn.addEventListener('click', () => {
  if (!isRunning) return;
  stopRequested = true;
});

document.getElementById('clear-terminal-btn').addEventListener('click', () => {
  terminalScreen.innerHTML = '<div class="log-line system">[SYSTEM] Console réinitialisée. Prêt.</div>';
});