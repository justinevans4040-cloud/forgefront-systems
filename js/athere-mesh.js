/**
 * Athere Mesh product page — pillar notes + eager hero globe mount.
 */
function testMeshPillar(type) {
  const box = document.getElementById("mesh-log-box");
  const status = document.getElementById("monitor-status");
  if (!box || !status) return;
  const time = new Date().toLocaleTimeString();
  let html = "";

  if (type === "founder") {
    status.textContent = "Model-Agnostic";
    html = `<div class="mesh-log-line"><span>[${time}]</span> Connect any LLM (Google DeepMind, OpenAI, Anthropic, Meta, or local Ollama/vLLM). You keep keys and hard rate limits.</div>`;
  } else if (type === "policy") {
    status.textContent = "MEA Separation";
    html = `<div class="mesh-log-line"><span>[${time}]</span> Structural Manager/Executor/Auditor boundary: executing agents cannot mark their own work complete.</div>`;
  } else if (type === "audit") {
    status.textContent = "QR18 Proof";
    html = `<div class="mesh-log-line"><span>[${time}]</span> 6-level QR18 verification checks ledger actors, SHA-256 artifacts, certifier independence, and mission proof before completion.</div>`;
  } else if (type === "rollback") {
    status.textContent = "Fact Supersession";
    html = `<div class="mesh-log-line"><span>[${time}]</span> Expected-revision CAS and atomic fact supersession block stale specs from active runs and enable clean rollback.</div>`;
  }

  box.insertAdjacentHTML("beforeend", html);
  box.scrollTop = box.scrollHeight;
}

window.testMeshPillar = testMeshPillar;

function motionOk() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

async function mountHeroGlobe() {
  if (motionOk()) document.documentElement.classList.remove("ff-reduce");
  const el = document.querySelector(".mesh-hero-globe[data-island]");
  const compose = el?.closest(".mesh-hero-compose");
  if (!el || el.dataset.mounted || el.classList.contains("is-live")) return;
  try {
    const { mount } = await import("./fx/islands.js");
    await mount(el);
    compose?.classList.add("has-globe");
  } catch (e) {
    compose?.classList.add("globe-failed");
    console.warn("[athere-mesh] globe mount", e);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountHeroGlobe);
} else {
  mountHeroGlobe();
}