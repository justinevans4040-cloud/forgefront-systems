/* Source data moved verbatim from the live page scripts (Dec 10, 2026 production). Do not edit wording here without the founder. */
(function(){
const AGENTS = [
  {
    id:'miss-vale-prime',mono:'MVP',prime:true,
    name:'Miss Vale Prime',
    role:'Command & Mission Supervisor',
    cluster:'Tier #2 Authority · Manager (MEA)',
    runtimeId:'miss-vale-prime',
    executor:'mission-supervisor',
    authority:'Second only to Human Operator',
    blurb:'Commands mission supervision, work allocation, and high-blast halt/approve governance directly below the human founder—without ever self-certifying completion.',
    pitch:'Miss Vale Prime is the singular executive command operator of TITAN—there is only one Miss Vale Prime, never diluted into a generic chatbot. Positioned at Tier #2 of TITAN’s locked Authority Chain directly beneath the human founder, she interprets authoritative mission state, initiates formal supervision, dispatches bounded work to deterministic executors (NYX, RUNE, LOOM, ECHO), and holds dangerous-authority halt/approve keys alongside The Britt 4.0 whenever QRA Sentinel flags high-blast-radius output.',
    jobs:[
      ['Mission Supervision & Allocation','Opens authoritative mission supervision (supervise_mission), decomposes objectives into verifiable subgoals, and routes work envelopes across the Resonance Bus.'],
      ['High-Blast Halt & Escalation Gate','Receives blocked-output risk and blast-radius packets from QRA Sentinel, exercising Tier #2 halt/approve governance or escalating directly to the human operator.'],
      ['Mid-Flight Drift & Supersession Control','Coordinates Authoritative Fact Supersession and rollback checkpoints whenever specs, certs, or physical conditions change mid-mission.'],
      ['Decision-Ready Founder Briefs','Condenses multi-agent telemetry, ledger revisions, and pending approvals into concise briefs so the human operator stays in final command.']
    ],
    boundary:'Structurally barred under TITAN’s Manager / Executor / Auditor (MEA) contract from advancing completedWork or emitting completed at the state-service boundary. Even Tier #2 command authority cannot self-certify a mission—completion requires independent verification by QRA Audit across all 6 levels of QR18.',
    status:'Authenticated via service-bound envelope (envelope.agent_id = miss-vale-prime), recorded on hash-chained transitionHistory, and active in TITAN’s deterministic mission orchestrator. Always subordinate to direct authenticated founder orders.'
  },
  {
    id:'the-britt',mono:'B4',prime:true,
    name:'The Britt 4.0',
    role:'Dual-Key Governance · High-Blast Authority Co-Holder',
    cluster:'Tier #2 Co-Authority · Governance',
    runtimeId:'the-britt',
    executor:'authority-co-holder',
    authority:'Co-Holder with Miss Vale Prime',
    blurb:'Co-holds TITAN’s dangerous-authority halt and approve surface alongside Miss Vale Prime, enforcing dual-key discipline on high-blast-radius work below the human operator.',
    pitch:'The Britt 4.0 reinforces TITAN’s command layer by co-holding the high-blast-radius halt and approval surface alongside Miss Vale Prime. Rather than trusting any single autonomous process with irreversible actions, TITAN locks dangerous overrides behind explicit dual-key governance while preserving absolute founder override sovereignty.',
    jobs:[
      ['Dual-Key Halt & Approval Surface','Co-holds dangerous-authority verification keys with Miss Vale Prime for operations flagged as high blast radius.'],
      ['Infiltration & Escalation Backstop','Acts as an independent command-tier check if an agent behaves anomalously or produces high-risk output.'],
      ['Governance Separation','Keeps high-consequence override review cleanly isolated from everyday executor workflows and unprivileged workers.'],
      ['Audit-Logged Sign-Offs','Every governance intervention is cryptographically bound to the mission revision and persisted to the immutable ledger.']
    ],
    boundary:'Not a substitute for the human founder and never an unchecked executor—cannot bypass direct founder orders, cannot bypass QRA Audit’s 6-level QR18 proof checks, and cannot forge executor ledger history.',
    status:'Locked in packages/contracts/src/authority-chain.js directly beneath the human founder alongside Miss Vale Prime.'
  },
  {
    id:'nyx',mono:'NX',
    name:'NYX',
    role:'Deterministic Executor · Repository & Build Inspector',
    cluster:'Executor (MEA)',
    runtimeId:'nyx',
    executor:'repository-inspector',
    authority:'Tier #4 · Bounded Executor',
    blurb:'Inspects repositories, architecture, and artifacts deterministically—recording on-disk evidence to mission state without self-certifying.',
    pitch:'NYX is TITAN’s deterministic engineering executor. It inspects real source trees, architectural contracts, and on-disk build state, writing concrete, reproducible observations and artifact evidence into the authoritative mission ledger for independent review.',
    jobs:[
      ['Deterministic Repository Inspection','Counts and inspects real on-disk source, contract, and test files rather than hallucinating codebase state from stale context.'],
      ['Scoped Implementation Work','Executes bounded architecture and software tasks strictly inside registered capabilities and mission subgoals.'],
      ['Ledger-Recorded Performer Identity','Every evidence write records nyx inside service-computed recordedWorkPerformers on the hash-chained ledger.'],
      ['Model-Agnostic Execution','Operates cleanly over local open-weights models or enterprise BYOK APIs routed through Athere Mesh.']
    ],
    boundary:'Structurally blocked from advancing completedWork or emitting completed. Because NYX is recorded in recordedWorkPerformers, TITAN’s state service rejects any attempt by NYX to certify its own work.',
    status:'Implemented deterministic executor in TITAN’s functional team core; verified across hostile MEA self-certification tests.'
  },
  {
    id:'rune',mono:'RN',
    name:'RUNE',
    role:'Deterministic Executor · Live Verification Runner',
    cluster:'Executor (MEA)',
    runtimeId:'rune',
    executor:'node-test-runner',
    authority:'Tier #4 · Bounded Executor',
    blurb:'Executes real automated test suites directly against candidate changes and records exact pass/fail evidence before any completion claim.',
    pitch:'RUNE eliminates false "all tests pass" claims. Inside TITAN, RUNE runs real deterministic test commands directly against the workspace, captures exact pass/fail totals and failure diagnostics, and writes verified execution evidence into mission state.',
    jobs:[
      ['Direct Test-Suite Execution','Executes actual node/contract/integration test suites rather than guessing outcomes from LLM prose.'],
      ['Truthful Failure Reporting','If any test fails or a command errors, RUNE records exact failure evidence so the mission blocks fail-closed.'],
      ['Durable Checkpoint Verification','Validates mission state versions across inspect and test stages so checkpoints stay synchronized.'],
      ['Artifact Provenance Binding','Pairs real execution telemetry with producer identity for downstream SHA-256 QR18 verification.']
    ],
    boundary:'Cannot suppress failing tests, cannot rewrite authoritative completedWork, and cannot emit completed—independent certification belongs exclusively to QRA Audit.',
    status:'Active TITAN executor (`node-test-runner`) validated end-to-end across 530+ automated TITAN tests.'
  },
  {
    id:'loom',mono:'LM',
    name:'LOOM',
    role:'Compute, Queue & API Rate Governor',
    cluster:'Operations & Limits',
    runtimeId:'loom',
    executor:'loom-resource-snapshot',
    authority:'Tier #4 · Resource Guard',
    blurb:'Monitors live CPU, memory, and disk headroom while enforcing queues and hard API rate limiters so spend never spirals.',
    pitch:'LOOM protects host hardware and operating budgets. It captures live CPU, memory, and disk clearance snapshots, enforces bounded execution queues, and pairs with Athere Mesh’s hard API rate limiters and circuit breakers so verbose agent loops can never burn runaway API bills or starve production servers.',
    jobs:[
      ['Live Resource Snapshots','Measures real host CPU, memory, and disk clearance before admitting heavy workloads.'],
      ['API Spend & Call Circuit Breakers','Enforces hard rate limits on commercial LLM endpoints (Google, OpenAI, Anthropic, Meta) and prioritizes local zero-cost inference.'],
      ['Bounded Queue Serialization','Prevents concurrent runaway job storms by gating mission admission cleanly (`429 Retry-After`).'],
      ['Predictable Enterprise Economics','Keeps multi-agent execution bounded inside strict customer compute and budget ceilings.']
    ],
    boundary:'Cannot override founder orders, cannot bypass QRA Sentinel output blocks, and cannot mark work completed.',
    status:'Implemented TITAN executor (`loom-resource-snapshot`) paired with Athere Mesh rate-limiter and systemd resource caps.'
  },
  {
    id:'echo',mono:'EC',
    name:'ECHO',
    role:'Signal Drift & Resonance Bus Analyzer',
    cluster:'Telemetry & Bus',
    runtimeId:'echo',
    executor:'echo-signal-analyzer',
    authority:'Tier #4 · Signal Guard',
    blurb:'Audits structured Resonance Bus telemetry and workspace drift, binding verifiable evidence hashes to operational signals.',
    pitch:'ECHO keeps distributed multi-agent traffic clean and accountable. Instead of unstructured conversational essay loops, TITAN transmits typed signals over its zero-dependency Redis Resonance Bus—and ECHO inspects signal drift, validates seed identity, and records hashed evidence snapshots.',
    jobs:[
      ['Workspace & Signal Drift Analysis','Detects divergence between expected mission state and live workspace or bus telemetry early.'],
      ['Resonance Bus Integrity','Verifies structured typed signals and mandatory seed-identity guards across local and Tailscale-connected hosts.'],
      ['Cryptographic Evidence Hashing','Attaches deterministic SHA-256 hashes to every telemetry snapshot for auditability.'],
      ['Token-Burn Reduction','Replaces bloated prose handoffs with compact structured state signals.']
    ],
    boundary:'Read-and-analyze telemetry scope only—cannot mutate completedWork, bypass fact supersession, or issue completion claims.',
    status:'Implemented TITAN executor (`echo-signal-analyzer`) verified across cross-host Resonance Bus smoke proofs.'
  },
  {
    id:'qra-audit',mono:'QA',
    name:'QRA Audit',
    role:'Independent 6-Level QR18 Verification Certifier',
    cluster:'Auditor (MEA) · Sole Certifier',
    runtimeId:'qra_emerge_audit',
    executor:'proof-verifier',
    authority:'Sole Completed-Work Certifier',
    blurb:'Sole authority inside TITAN allowed to advance completedWork or emit completed—only after independently passing all 6 QR18 levels.',
    pitch:'QRA Audit Evidence Strike (`qra_emerge_audit`) is the structural cornerstone of "verification before completion." It writes zero work evidence itself so it stays strictly outside the recorded performer set, then independently re-evaluates all six levels of TITAN’s QR18 verification stack before certifying mission completion.',
    jobs:[
      ['Levels 1–2: Action & Artifact Lineage','Verifies service-recorded ledger performers and recomputes SHA-256 artifact bytes plus producer/verifier provenance.'],
      ['Level 3: Structural Independence Check','Confirms the certifier never appeared in recordedWorkPerformers and rejects vacuum certification with zero performers.'],
      ['Levels 4–5: Plan & Dependency Coverage','Confirms every subgoal and dependency is satisfied with empty pendingWork and empty failedWork.'],
      ['Level 6: Objective-Bound Mission Proof','Seals a SHA-256 mission proof bound directly to the objective, completedWork, and verified artifacts.']
    ],
    boundary:'Cannot perform work and certify it in the same mission or transition (perform-and-certify is rejected fail-closed). Cannot rubber-stamp empty work or caller-supplied payload strings.',
    status:'Sole authorized certifier in packages/contracts/src/execution-roles.js and packages/proof/src/qr18-layered-verification.js.'
  },
  {
    id:'qra-sentinel',mono:'QS',
    name:'QRA Sentinel',
    role:'Output Governor & Last-Line Blast-Radius Screen',
    cluster:'Tier #3 · Safety Governor',
    runtimeId:'qra_sentinel',
    executor:'output-governor',
    authority:'Tier #3 · Output Screen',
    blurb:'Screens agent output (never blocks founder input) for destructive or unauthorized actions, logs exact blast radius, and escalates to Miss Vale Prime.',
    pitch:'QRA Sentinel is TITAN’s last-line output governor. Using precise command-grade triggers rather than brittle keyword censorship, it evaluates what agents attempt to output—classifying risk level and blast radius, suppressing dangerous deliveries into the immutable audit trail, and escalating straight to Miss Vale Prime and the human operator.',
    jobs:[
      ['Output-Only Governance','Screens what agents produce—never blocks or censors authenticated human founder instructions.'],
      ['Precision Trigger Detection','Catches command-grade destructive syntax and security violations without false-positive paralysis on benign discussion.'],
      ['Blast-Radius Classification & Audit','On block: suppresses delivery, records exact trigger + risk level + blast radius, and preserves the blocked output in the audit log.'],
      ['Immediate Tier #2 Escalation','Routes flagged high-risk items directly to Miss Vale Prime and The Britt 4.0 for human-backed disposition.']
    ],
    boundary:'Does not outrank Miss Vale Prime, The Britt 4.0, or the human founder. On authenticated founder override, QRA Sentinel still logs the assessment (`overridden`) without suppressing the founder’s order.',
    status:'Locked in packages/contracts/src/authority-chain.js and verified against adversarial screening suites.'
  },
  {
    id:'qra-recovery',mono:'QR',
    name:'QRA Recovery',
    role:'Interrupted-Mission & Supersession Coordinator',
    cluster:'Recovery (MEA)',
    runtimeId:'qra_recovery_driver',
    executor:'recovery-coordinator',
    authority:'Fail-Closed Block & Rollback',
    blurb:'Catches mid-flight interruptions, crashes, and superseded facts—locking missions into clean blocked checkpoints instead of silent corruption.',
    pitch:'When real-world conditions shift mid-job—a process crashes, a drawing revises from Rev B to Rev C, or a material cert fails—QRA Recovery ensures nothing silently pushes forward on obsolete truth. It moves interrupted work cleanly into `blocked` state and preserves atomic checkpoints for deterministic operator retry.',
    jobs:[
      ['Fail-Closed Interruption Handling','Transitions crashed or interrupted missions strictly to blocked so partial execution never reports success.'],
      ['Authoritative Fact Supersession','Works alongside TITAN’s expected-revision CAS ledger so superseded or revoked facts can never pollute active retrieval.'],
      ['Deterministic Checkpoint Recovery','Preserves clean versioned state snapshots enabling controlled rollback or branch recovery.'],
      ['Zero Silent Corruption','Eliminates half-finished ghost states after host restarts or network drops.']
    ],
    boundary:'May emit `blocked` only—cannot execute builds, cannot advance completedWork, and cannot emit `completed`.',
    status:'Implemented TITAN recovery coordinator (`recovery-coordinator`) validated across crash/restart and CAS supersession tests.'
  },
  {
    id:'caretaker',mono:'CT',
    name:'Caretaker',
    role:'Fleet Health & Closed-Registry Inspector',
    cluster:'Operations & Integrity',
    runtimeId:'caretaker',
    executor:'caretaker-fleet-health',
    authority:'Tier #4 · Fleet Audit',
    blurb:'Continuously audits wired vs. unwired agents across the closed registry so parked or unverified components never slip into live execution.',
    pitch:'Caretaker keeps TITAN’s operational roster strictly honest. Rather than allowing ghost plugins or half-wired scripts to silently enter production runs, Caretaker inspects every registered agent, reports exact executor readiness, and verifies that disabled or parked units stay cleanly locked out.',
    jobs:[
      ['Wired vs. Unwired Fleet Audits','Reports exact counts and identities of live verified executors versus disabled or parked registry entries.'],
      ['Closed-Registry Enforcement','Ensures only normalized, registry-approved identities can present signed envelopes at the state boundary.'],
      ['Service Readiness Verification','Confirms health endpoints, loopback/auth boundaries, and clean post-restart recovery counts.'],
      ['Zero Hidden Drift','Prevents unverified components from masquerading as active production capabilities.']
    ],
    boundary:'Inspection and readiness reporting only—cannot enable parked clusters without operator authorization and cannot certify mission completion.',
    status:'Active TITAN executor (`caretaker-fleet-health`) verified on live Ichabod service startup and health checks.'
  }
];
const CLUSTERS = [
  {
    id:'qra-incident-response',
    sku:'6 Chained Roles · 9 Deliverables',
    name:'QRA Incident Response Cluster',
    role:'Deterministic Outage, Agent-Drift & Security Incident Command',
    tiers:'vanguard_qra_incident_response (Rank 95) · commercial_qra_incident_response (Rank 76)',
    blurb:'Converts outages, automation failures, AI-agent drift, and security incidents into classified severity, live port/signal timelines, preservation-first runbooks, recovery plans, and Sentinel-screened comms.',
    chain:'qra_triage → qra_signal_watch → qra_route_controller → qra_recovery_driver → qra_sentinel → qra_comms_runner',
    pitch:'Wired into TITAN’s mission orchestrator, the QRA Incident Response Cluster runs a 6-stage deterministic handoff chain with optional model-agnostic LLM synthesis. It inspects live host ports and workspace mission anomalies, drafts preservation-first containment runbooks before restarts, halts unsafe outputs fail-closed through QRA Sentinel, and refuses to invent root causes or unapproved ETAs.',
    jobs:[
      ['1. qra_triage','Classifies incident class (security, outage, AI-agent drift, safety/legal), computes severity, and flags founder/human escalation rules.'],
      ['2. qra_signal_watch','Probes live local ports and recent mission anomalies on disk to construct a timestamped signal_timeline.'],
      ['3. qra_route_controller','Produces preservation-first diagnostic/containment runbooks and a prioritized risk_register.'],
      ['4. qra_recovery_driver','Builds staged, reversible recovery_plan steps plus a grounded postmortem_skeleton.'],
      ['5. qra_sentinel','Screens every runbook action and comms draft for blast-radius triggers—failing closed on danger.'],
      ['6. qra_comms_runner','Outputs screened internal/external comms_blocks and next_actions with zero fabricated root causes or unapproved ETAs.']
    ],
    boundary:'Structurally bound under TITAN’s MEA contract: cannot advance completedWork or self-certify. Every run writes a SHA-256 hash-chained artifact and requires independent 6-level QR18 verification by QRA Audit (qra_emerge_audit).',
    status:'Verified Deliverables (9): incident_brief, severity, signal_timeline, runbook, risk_register, comms_blocks, recovery_plan, postmortem_skeleton, next_actions · Model-agnostic (local open-weights or BYOK APIs).'
  },
  {
    id:'security-deployment-team',
    sku:'10 Chained Roles (5 L0 → 5 L3) · 10 Deliverables',
    name:'Security Deployment Team',
    role:'Two-Tier Defensive Hardening, Secret Hygiene & Agent AppSec',
    tiers:'vanguard_security_deployment (Rank 95) · commercial_security_deployment (Rank 76)',
    blurb:'5 Level-0 Operators feeding 5 Level-3 Officers: audits real workspaces, lockfiles, local ports, backup readiness, plaintext secret indicators (zero raw secret echo), and prompt-injection/A2A boundaries.',
    chain:'5 L0 Operators (Intake → Asset → Patch → Log → Backup) → 5 L3 Officers (Zero Trust → Hardening → Recovery → Agent AppSec → Commander)',
    pitch:'A strictly defensive, non-destructive, path-contained two-tier security team. Five Level-0 Operators capture live on-disk workspace, dependency, port, secret-hygiene, and backup telemetry; five Level-3 Officers synthesize zero-trust identity maps, reversible hardening plans, endpoint recovery playbooks, and prompt-injection/A2A security posture. Offensive or unauthorized requests are rejected fail-closed.',
    jobs:[
      ['L0-1 & L0-2 (Intake Ranger → Asset Mapper)','Enforces strictly defensive scope (rejects exploit/offensive requests fail-closed), verifies path containment, and inventories repos and live local ports.'],
      ['L0-3 to L0-5 (Patch → Log Sweeper → Backup Tech)','Audits dependency lockfiles, flags plaintext private-key/API-token patterns without echoing raw secret bytes, and checks backup readiness.'],
      ['L3-1 & L3-2 (Zero Trust → Cloud/Network Hardening)','Maps identity/access posture (asset_and_identity_map) and builds reversible loopback, firewall, and TLS controls (hardening_plan).'],
      ['L3-3 & L3-4 (Endpoint Recovery → Agent AppSec)','Drafts rollback-first recovery playbooks (deployment_tasks), prompt-injection audits (agent_health_report, drift_recode_actions), and a2a_coordination_map.'],
      ['L3-5 (Security Commander)','Assembles executive security_brief, prioritized risk_register, verification_evidence, and next_actions through mandatory QRA Sentinel screening.']
    ],
    boundary:'Strictly defensive, non-destructive, reversible, and path-contained. Rejects offensive/exploit scope fail-closed, never echoes raw secret bytes into logs or artifacts, and requires independent QRA Audit QR18 certification.',
    status:'Verified Deliverables (10): security_brief, asset_and_identity_map, risk_register, hardening_plan, deployment_tasks, agent_health_report, drift_recode_actions, a2a_coordination_map, verification_evidence, next_actions · Model-agnostic.'
  },
  {
    id:'operations-support',
    sku:'6 Chained Roles · 8 Deliverables',
    name:'Operations Support Cluster',
    role:'Deterministic Operational Execution, SOPs, Metrics & Blocker Control',
    tiers:'vanguard_operations_support (Rank 95) · commercial_operations_support (Rank 76)',
    blurb:'Turns unstructured operational inputs into prioritized task boards, explicit owner maps exposing unowned or undated work, repeatable SOP checklists, real metrics, and Sentinel-screened weekly closeouts.',
    chain:'ops_loop_captain → task_intake_agent → sop_builder_agent → metrics_clerk_agent → blocker_chaser_agent → ops_qc_sentinel',
    pitch:'Built for teams that cannot afford silent dropped balls or fabricated KPIs. The Operations Support Cluster fails closed (NEEDS_INPUT) on empty inputs, exposes missing owners and missing deadlines transparently instead of smoothing them over, detects recurring work to draft clean SOPs, escalates sensitive legal/payroll/HR/compliance items to human leadership, and screens every output through QRA Sentinel.',
    jobs:[
      ['1. ops_loop_captain','Validates actionable operational input (failing closed with NEEDS_INPUT when empty) and locks scope in ops_brief.'],
      ['2. task_intake_agent','Normalizes raw notes into a prioritized task_board and honest owner_map exposing unowned or overdue items.'],
      ['3. sop_builder_agent','Identifies recurring operational cycles and writes concise step-by-step sop_draft checklists.'],
      ['4. metrics_clerk_agent','Calculates deterministic completion, overdue, and activity counts (metric_snapshot) with zero invented precision.'],
      ['5. blocker_chaser_agent','Builds the blocker_register and separates routine follow-ups from sensitive legal/HR/payroll/compliance human escalations.'],
      ['6. ops_qc_sentinel','Screens all outputs through QRA Sentinel and produces the final weekly_closeout and next_actions.']
    ],
    boundary:'Fails closed on empty input, never hides unowned tasks or fabricates KPIs, escalates legal/payroll/HR/compliance domains to human decision-makers, and requires independent QRA Audit QR18 certification.',
    status:'Verified Deliverables (8): ops_brief, task_board, owner_map, sop_draft, metric_snapshot, blocker_register, weekly_closeout, next_actions · Model-agnostic (local open-weights or BYOK APIs).'
  }
];
const TITAN_AGENTS = [
  {
    id:'miss-vale-prime',prime:true,tag:'Tier #2',tagClass:'',
    name:'Miss Vale Prime',
    role:'Command & Mission Supervisor (mission-supervisor)',
    runtimeId:'miss-vale-prime',executor:'mission-supervisor',authority:'Tier #2 · Below Human Founder',
    desc:'The singular Miss Vale inside TITAN—never duplicated or diluted into a generic chatbot. Commands mission supervision, work allocation, and high-blast halt/approve governance directly below the human founder.',
    pitch:'Miss Vale Prime is TITAN’s sole executive command operator. Positioned at Tier #2 of TITAN’s locked Authority Chain directly beneath the human founder, she interprets authoritative mission state, opens formal mission supervision (supervise_mission), routes scoped envelopes to deterministic executors (NYX, RUNE, LOOM, ECHO), and holds dangerous-authority halt/approve keys alongside The Britt 4.0 whenever QRA Sentinel flags high-blast-radius output.',
    jobs:[
      ['Mission Supervision & Subgoal Routing','Starts authoritative supervision, breaks objectives into verifiable steps, and allocates work over the Resonance Bus.'],
      ['High-Blast Halt & Escalation Surface','Reviews blast-radius blocks escalated by QRA Sentinel and exercises Tier #2 halt/approve governance or routes directly to the human operator.'],
      ['Authoritative Fact Supersession','Coordinates mid-flight state supersession and clean rollback checkpoints whenever specs, certs, or physical conditions shift.'],
      ['Executive Founder Briefs','Surfaces concise, ledger-backed priority briefs so the human founder always holds final command.']
    ],
    boundary:'Structurally barred under TITAN’s Manager / Executor / Auditor (MEA) contract from advancing completedWork or emitting completed at the state-service boundary. Even Tier #2 command authority cannot self-certify—completion belongs solely to QRA Audit after passing all 6 levels of QR18.',
    status:'Service-bound envelope identity (`miss-vale-prime`), logged in hash-chained transitionHistory, always subordinate to direct authenticated founder orders.'
  },
  {
    id:'the-britt',tag:'Tier #2 Co-Authority',tagClass:'purple',
    name:'The Britt 4.0',
    role:'Dual-Key High-Blast Authority Co-Holder',
    runtimeId:'the-britt',executor:'authority-co-holder',authority:'Co-Holder with Miss Vale Prime',
    desc:'Co-holds TITAN’s dangerous-authority halt and approve keys with Miss Vale Prime so no single autonomous unit controls irreversible actions.',
    pitch:'The Britt 4.0 reinforces TITAN’s governance tier by sharing high-blast-radius halt and approval authority directly alongside Miss Vale Prime—preventing single-point autonomous override on dangerous or irreversible operations while keeping absolute override sovereignty with the human founder.',
    jobs:[
      ['Dual-Key High-Blast Governance','Co-holds dangerous-authority halt/approve keys with Miss Vale Prime on elevated-risk actions.'],
      ['Infiltration Backstop','Provides a second independent command-tier checkpoint if an agent behaves anomalously.'],
      ['Clean Isolation From Execution','Remains structurally isolated from everyday executor jobs and unprivileged workers.'],
      ['Immutable Sign-Off Lineage','Every approval or halt binds cryptographically to the active mission revision.']
    ],
    boundary:'Never replaces the human founder, cannot override direct founder orders, and cannot bypass QRA Audit’s 6-level QR18 verification gate.',
    status:'Locked in packages/contracts/src/authority-chain.js directly beneath the human operator.'
  },
  {
    id:'nyx',tag:'Executor (MEA)',tagClass:'',
    name:'NYX',
    role:'Deterministic Repository & Architecture Inspector',
    runtimeId:'nyx',executor:'repository-inspector',authority:'Tier #4 · Bounded Executor',
    desc:'Inspects real on-disk codebases, contracts, and architecture deterministically—writing verified evidence into authoritative state without self-certifying.',
    pitch:'NYX executes bounded technical inspection and engineering work inside TITAN. It inspects actual source trees and artifact state on disk, recording reproducible evidence into the mission ledger where it is tagged in service-computed recordedWorkPerformers.',
    jobs:[
      ['Deterministic On-Disk Inspection','Counts and verifies real source, contract, and test files directly on disk instead of guessing from stale context.'],
      ['Scoped Architecture & Build Execution','Performs bounded software tasks strictly within registered capabilities and mission subgoals.'],
      ['Service-Recorded Performer Identity','Every evidence write automatically binds nyx into recordedWorkPerformers on the hash-chained ledger.'],
      ['Model-Agnostic Backend Support','Executes cleanly with local open-weights models or customer BYOK commercial APIs.']
    ],
    boundary:'Structurally rejected by the state service if it attempts to advance completedWork or emit completed—no performer may ever grade its own work.',
    status:'Implemented deterministic executor (`repository-inspector`) verified across hostile MEA self-certification suites.'
  },
  {
    id:'rune',tag:'Executor (MEA)',tagClass:'purple',
    name:'RUNE',
    role:'Deterministic Verification & Test Runner',
    runtimeId:'rune',executor:'node-test-runner',authority:'Tier #4 · Bounded Executor',
    desc:'Runs live automated test suites directly against workspace changes and records exact pass/fail evidence—blocking false "all tests pass" claims.',
    pitch:'RUNE anchors TITAN in real execution reality. Rather than relying on model prose asserting that code works, RUNE runs actual test suites directly against the workspace, captures exact pass/fail counts and runtime errors, and persists verifiable evidence before audit.',
    jobs:[
      ['Direct Automated Test Execution','Runs real contract, integration, and hostile security suites directly against candidate changes.'],
      ['Fail-Closed Error Capture','Records exact failing assertions so broken builds block cleanly rather than silently completing.'],
      ['State-Version Checkpoint Guard','Validates durable mission state versions across inspect and test stages.'],
      ['Provenance Binding','Binds concrete execution outputs with producer identity for downstream QR18 SHA-256 verification.']
    ],
    boundary:'Cannot suppress test failures, cannot mutate completedWork, and cannot emit completed—certification belongs strictly to QRA Audit.',
    status:'Implemented TITAN executor (`node-test-runner`) exercised across 530+ automated TITAN tests.'
  },
  {
    id:'loom',tag:'Compute & Limits',tagClass:'gold',
    name:'LOOM',
    role:'Resource Snapshot & API Rate Governor',
    runtimeId:'loom',executor:'loom-resource-snapshot',authority:'Tier #4 · Budget Guard',
    desc:'Captures live CPU, memory, and disk headroom while enforcing queues and hard API rate limiters so multi-agent loops never spike cloud spend.',
    pitch:'LOOM guards both host stability and customer operating economics. It checks live hardware clearance before admitting heavy workloads and works alongside Athere Mesh’s hard API rate limiters and circuit breakers to prevent runaway commercial API burn.',
    jobs:[
      ['Live Host Clearance Snapshots','Reports real CPU, RAM, and disk headroom before executing compute-intensive missions.'],
      ['API Spend & Call Circuit Breakers','Enforces hard rate limits on commercial endpoints (Google DeepMind, OpenAI, Anthropic, Meta) and favors zero-cost local routing.'],
      ['Serialized Admission Control','Prevents runaway concurrent storms with strict admission queuing (`429 Retry-After`).'],
      ['Hardware Resource Caps','Pairs with systemd CPU, memory, and task ceilings on on-premise servers.']
    ],
    boundary:'Cannot override founder orders, cannot bypass QRA Sentinel output blocks, and cannot certify mission completion.',
    status:'Active TITAN executor (`loom-resource-snapshot`) protecting local and hybrid API budgets.'
  },
  {
    id:'echo',tag:'Telemetry & Bus',tagClass:'gold',
    name:'ECHO',
    role:'Signal Drift & Resonance Bus Analyzer',
    runtimeId:'echo',executor:'echo-signal-analyzer',authority:'Tier #4 · Signal Guard',
    desc:'Monitors structured Resonance Bus signals and workspace drift, hashing verifiable telemetry snapshots instead of bloated prose handoffs.',
    pitch:'ECHO keeps multi-agent communication fast, compact, and tamper-evident. Instead of burning tokens passing long conversational essays across agents, TITAN routes structured typed signals over its zero-dependency Redis Resonance Bus—and ECHO verifies drift and evidence hashes.',
    jobs:[
      ['Signal & Workspace Drift Detection','Flags state divergence across workspaces and hosts before obsolete assumptions propagate.'],
      ['Resonance Bus Seed Verification','Verifies mandatory seed-identity guards and atomic bus transitions over Tailscale/Redis.'],
      ['SHA-256 Telemetry Hashing','Binds cryptographic hashes directly to workspace signal snapshots.'],
      ['Low-Token Structured Routing','Eliminates redundant conversational context bloat between agents.']
    ],
    boundary:'Telemetry analysis scope only—cannot mutate completedWork, bypass fact supersession, or certify completion.',
    status:'Implemented TITAN executor (`echo-signal-analyzer`) verified across cross-host Resonance Bus smoke proofs.'
  },
  {
    id:'qra-audit',tag:'Auditor · Sole Certifier',tagClass:'',
    name:'QRA Audit',
    role:'Independent 6-Level QR18 Proof Verifier',
    runtimeId:'qra_emerge_audit',executor:'proof-verifier',authority:'Sole Completed-Work Authority',
    desc:'The sole agent inside TITAN authorized to advance completedWork or emit completed—strictly after passing all 6 independent QR18 levels.',
    pitch:'QRA Audit Evidence Strike (`qra_emerge_audit`) enforces "verification before completion" in code. Writing zero work evidence itself keeps it outside recordedWorkPerformers so it can independently verify all six QR18 layers—rejecting bare PASS/FAIL flags, forged envelopes, and vacuum certifications fail-closed.',
    jobs:[
      ['QR18 L1–L2 (Performers & Artifacts)','Confirms recorded ledger performers and verifies SHA-256 artifact bytes plus producer/verifier provenance.'],
      ['QR18 L3 (Structural Independence)','Verifies certifier is absent from recordedWorkPerformers and rejects empty-performer rubber-stamping.'],
      ['QR18 L4–L5 (Subgoals & Graph)','Verifies full plan coverage with empty pendingWork and empty failedWork.'],
      ['QR18 L6 (Objective-Bound Proof)','Seals a SHA-256 mission proof bound directly to the objective and completedWork.']
    ],
    boundary:'Cannot perform work and certify it in the same mission or transition (perform-and-certify rejected fail-closed). Caller payloads never grant identity or override ledger truth.',
    status:'Sole authorized completion certifier in packages/contracts/src/execution-roles.js and qr18-layered-verification.js.'
  },
  {
    id:'qra-sentinel',tag:'Tier #3 · Safety Governor',tagClass:'purple',
    name:'QRA Sentinel',
    role:'Output Governor & Blast-Radius Screen',
    runtimeId:'qra_sentinel',executor:'output-governor',authority:'Tier #3 · Last-Line Output Screen',
    desc:'Screens agent output (never blocks founder input) for destructive or unauthorized actions, logs exact blast radius, and escalates to Miss Vale Prime.',
    pitch:'QRA Sentinel serves as TITAN’s last-line output governor. Rather than naively censoring prompts, it inspects what agents try to output using command-grade precision triggers—suppressing high-blast-radius actions into an immutable audit trail and escalating immediately to Miss Vale Prime and the founder.',
    jobs:[
      ['Output-Only Governance','Screens agent outputs strictly—never blocks or overrides authenticated founder orders.'],
      ['Command-Grade Precision Triggers','Catches destructive commands and security breaches without false-positive paralysis on benign terms.'],
      ['Blast-Radius Classification','Logs exact trigger, risk level, blast radius, and blocked artifact into the immutable audit record.'],
      ['Direct Tier #2 Escalation','Routes flagged outputs immediately to Miss Vale Prime and The Britt 4.0 for disposition.']
    ],
    boundary:'Does not outrank Miss Vale Prime, The Britt 4.0, or the human founder; on authenticated founder override it logs (`overridden`) without suppressing the order.',
    status:'Locked in packages/contracts/src/authority-chain.js and validated under hostile screening tests.'
  },
  {
    id:'qra-recovery',tag:'Recovery (MEA)',tagClass:'gold',
    name:'QRA Recovery',
    role:'Interrupted-Mission & Supersession Coordinator',
    runtimeId:'qra_recovery_driver',executor:'recovery-coordinator',authority:'Fail-Closed Block & Checkpoint',
    desc:'Locks interrupted, crashed, or superseded missions cleanly into blocked state with durable checkpoints so partial work never looks done.',
    pitch:'Real environments suffer restarts, mid-flight spec changes, and network drops. QRA Recovery guarantees fail-closed integrity by transitioning interrupted missions cleanly to `blocked`, working alongside Authoritative Fact Supersession so obsolete truth never drives active steps.',
    jobs:[
      ['Fail-Closed Interruption Blocking','Moves crashed or interrupted runs cleanly into blocked state instead of corrupting completion records.'],
      ['Fact Supersession Alignment','Works alongside expected-revision CAS so superseded or revoked facts lock out of active retrieval.'],
      ['Versioned Checkpoints & Rollback','Preserves durable state snapshots for deterministic operator retry or branching.'],
      ['Post-Restart Continuity','Eliminates ghost half-completed runs across host reboots.']
    ],
    boundary:'Authorized to emit `blocked` only—cannot execute builds, advance completedWork, or emit completed.',
    status:'Implemented TITAN recovery coordinator (`recovery-coordinator`) validated across crash/restart tests.'
  },
  {
    id:'caretaker',tag:'Fleet Integrity',tagClass:'',
    name:'Caretaker',
    role:'Fleet Health & Closed-Registry Inspector',
    runtimeId:'caretaker',executor:'caretaker-fleet-health',authority:'Tier #4 · Readiness Audit',
    desc:'Audits wired vs. unwired agents across TITAN’s closed registry so parked or unimplemented components stay cleanly locked out.',
    pitch:'Caretaker keeps TITAN’s active roster transparent and honest. It inspects every registered agent entry, verifies executor wiring and service health boundaries, and ensures unimplemented or parked clusters cannot silently execute.',
    jobs:[
      ['Wired vs. Unwired Inventory','Reports exact counts of verified active executors versus parked registry entries.'],
      ['Closed-Registry Hygiene','Ensures only registered identities pass envelope normalization at the state boundary.'],
      ['Live Health Verification','Validates loopback/auth boundaries and clean zero-corrupt startup state.'],
      ['Operational Honesty','Prevents placeholder scripts from presenting as live production agents.']
    ],
    boundary:'Inspection and health reporting only—cannot enable parked clusters unilaterally and cannot certify mission completion.',
    status:'Active TITAN executor (`caretaker-fleet-health`) verified on live service startup and health endpoints.'
  }
];
const TITAN_CLUSTERS = [
  {
    id:'qra-incident-response',
    name:'QRA Incident Response Cluster',
    badge:'Verified Live · Wave 1',
    roleCount:'6 Chained Roles · 9 Deliverables',
    clusterIds:'vanguard_qra_incident_response (Rank 95) · commercial_qra_incident_response (Rank 76)',
    pipeline:'qra_triage → qra_signal_watch → qra_route_controller → qra_recovery_driver → qra_sentinel → qra_comms_runner',
    role:'Deterministic Outage, Agent-Drift & Security Incident Command',
    desc:'Turns outages, automation failures, AI-agent drift, and security incidents into classified severity, live local-port and mission-anomaly timelines, preservation-first runbooks, recovery plans, and Sentinel-screened comms.',
    pitch:'Wired directly into TITAN’s mission orchestrator and closed fleet registry, the QRA Incident Response Cluster executes a 6-stage deterministic handoff pipeline with optional model-agnostic LLM synthesis. It inspects live host signals and workspace anomalies on disk, builds preservation-first containment runbooks before restarts, blocks unsafe output fail-closed through QRA Sentinel, and refuses to invent root causes or unapproved ETAs.',
    jobs:[
      ['1. qra_triage (Severity & Blast Classification)','Classifies incident class (security, outage, AI-agent drift, safety/legal), assigns deterministic severity, and flags mandatory human/founder escalation boundaries.'],
      ['2. qra_signal_watch (Live Signal & Anomaly Capture)','Checks real local service ports, recent mission state anomalies, and workspace artifacts to assemble a timestamped signal_timeline without guesswork.'],
      ['3. qra_route_controller (Containment & Runbook Routing)','Builds preservation-first diagnostic and containment runbooks plus a prioritized risk_register so forensic evidence is captured before recovery restarts.'],
      ['4. qra_recovery_driver (Reversible Recovery & Postmortem)','Produces staged, reversible recovery_plan steps with explicit verification checks and a structured postmortem_skeleton tied strictly to observed evidence.'],
      ['5. qra_sentinel (Fail-Closed Output Screen)','Screens every draft action, runbook command, and communication block for high-blast-radius triggers—halting the wave fail-closed if anything dangerous appears.'],
      ['6. qra_comms_runner (Screened Stakeholder Comms)','Generates clean internal and external comms_blocks plus actionable next_actions with zero fabricated root causes and zero unapproved delivery ETAs.']
    ],
    boundary:'Executes strictly inside MEA bounds: the cluster cannot advance completedWork or self-certify completion. Every wave seals a SHA-256 hash-chained artifact on disk and passes independent 6-level QR18 verification by QRA Audit (qra_emerge_audit) before the mission marks complete.',
    status:'Verified Deliverables (9): incident_brief, severity, signal_timeline, runbook, risk_register, comms_blocks, recovery_plan, postmortem_skeleton, next_actions · Model-agnostic (local open-weights or BYOK APIs) · Covered by TITAN integration and hostile-screen test suites.'
  },
  {
    id:'security-deployment-team',
    name:'Security Deployment Team',
    badge:'Verified Live · Wave 1',
    roleCount:'10 Chained Roles (5 L0 → 5 L3) · 10 Deliverables',
    clusterIds:'vanguard_security_deployment (Rank 95) · commercial_security_deployment (Rank 76)',
    pipeline:'5 L0 Operators (Intake → Asset → Patch → Log → Backup) → 5 L3 Officers (Zero Trust → Hardening → Recovery → Agent AppSec → Commander)',
    role:'Two-Tier Defensive Hardening, Secret Hygiene & Agent AppSec Team',
    desc:'10 chained defensive specialists auditing real workspaces, lockfiles, local ports, backup readiness, plaintext secret indicators (without echoing raw keys), and prompt-injection/A2A boundaries.',
    pitch:'Built as a strict two-tier defensive command chain—5 Level-0 Field Operators feeding 5 Level-3 Specialist Officers—the Security Deployment Team runs non-destructive, path-contained posture audits across customer workspaces and multi-agent deployments. Offensive, exploit, or unauthorized requests are rejected fail-closed before execution, and secret-hygiene scanners flag credential exposure patterns without ever echoing raw secret bytes into logs or artifacts.',
    jobs:[
      ['L0-1 & L0-2: l0_intake_ranger → l0_asset_mapper','Enforces strictly defensive scope (rejects offensive/exploit prompts fail-closed), validates workspace path containment, and inventories on-disk assets, repos, and live local ports.'],
      ['L0-3 to L0-5: l0_patch_runner → l0_log_sweeper → l0_backup_drill_tech','Checks package lockfiles and patch hygiene, scans for plaintext private-key/API-token indicators without echoing raw secret bytes, and verifies backup/recovery artifact readiness.'],
      ['L3-1 & L3-2: l3_identity_zero_trust_officer → l3_cloud_network_hardening_officer','Maps identity and least-privilege access boundaries (asset_and_identity_map) and drafts reversible loopback, firewall, and TLS hardening controls (hardening_plan).'],
      ['L3-3: l3_endpoint_recovery_officer','Builds rollback-first endpoint and service recovery playbooks (deployment_tasks) ensuring every defensive change is reversible with minimal blast radius.'],
      ['L3-4: l3_agent_appsec_officer','Audits prompt-injection vectors, agent health (agent_health_report), drift recode actions (drift_recode_actions), and agent-to-agent boundaries (a2a_coordination_map).'],
      ['L3-5: l3_security_commander','Synthesizes executive security_brief, prioritized risk_register, verification_evidence, and next_actions—subject to mandatory QRA Sentinel screening before release.']
    ],
    boundary:'Strictly defensive, non-destructive, reversible, and path-contained. Rejects offensive/unauthorized requests fail-closed, never echoes raw secret values into outputs or artifacts, and cannot self-certify mission completion (solely certified by QRA Audit under QR18).',
    status:'Verified Deliverables (10): security_brief, asset_and_identity_map, risk_register, hardening_plan, deployment_tasks, agent_health_report, drift_recode_actions, a2a_coordination_map, verification_evidence, next_actions · Model-agnostic (local open-weights or BYOK APIs).'
  },
  {
    id:'operations-support',
    name:'Operations Support Cluster',
    badge:'Verified Live · Wave 1',
    roleCount:'6 Chained Roles · 8 Deliverables',
    clusterIds:'vanguard_operations_support (Rank 95) · commercial_operations_support (Rank 76)',
    pipeline:'ops_loop_captain → task_intake_agent → sop_builder_agent → metrics_clerk_agent → blocker_chaser_agent → ops_qc_sentinel',
    role:'Deterministic Operational Execution, SOPs, Metrics & Blocker Control',
    desc:'Converts unstructured operational work into prioritized task boards, explicit owner maps exposing unowned or undated work, repeatable SOP checklists, real metrics, and Sentinel-screened weekly closeouts.',
    pitch:'Designed for real operating teams that cannot afford silent dropped balls or hallucinated KPIs, the Operations Support Cluster transforms raw task dumps and recurring operational workflows into crisp execution artifacts. It fails closed (NEEDS_INPUT) on empty inputs, surfaces unowned tasks and missing deadlines explicitly instead of smoothing them over, flags sensitive legal/HR/payroll/compliance domains for human leadership, and never invents fake metric precision.',
    jobs:[
      ['1. ops_loop_captain (Scope Gate & Intake Guard)','Validates actionable operational input (failing closed with NEEDS_INPUT when empty) and sets clear mission boundaries for the cycle (ops_brief).'],
      ['2. task_intake_agent (Task Board & Honest Owner Map)','Normalizes work into a structured task_board and explicit owner_map—highlighting unowned tasks, missing due dates, and overdue items without hiding gaps.'],
      ['3. sop_builder_agent (Repeatable SOP Checklists)','Detects recurring operational loops (weekly closeouts, onboarding, audits) and drafts clean, step-by-step sop_draft checklists ready for operator review.'],
      ['4. metrics_clerk_agent (Deterministic Metric Snapshot)','Computes exact counts, completion percentages, overdue ratios, and workspace activity (metric_snapshot) strictly from verified inputs—zero fabricated numbers.'],
      ['5. blocker_chaser_agent (Prioritized Blocker & Escalation Map)','Builds the blocker_register, separating routine follow-ups from sensitive legal, payroll, HR, or compliance escalations that require direct human authority.'],
      ['6. ops_qc_sentinel (Sentinel QC & Weekly Closeout)','Runs QRA Sentinel screening across every draft artifact, publishing a clean weekly_closeout and prioritized next_actions only when all checks pass.']
    ],
    boundary:'Fails closed on missing input, never hides unowned tasks or invents KPIs, escalates legal/payroll/HR/compliance items to human operators, and cannot self-certify mission completion (solely certified by QRA Audit under QR18).',
    status:'Verified Deliverables (8): ops_brief, task_board, owner_map, sop_draft, metric_snapshot, blocker_register, weekly_closeout, next_actions · Model-agnostic (local open-weights or BYOK APIs).'
  }
];
window.FF_FLEET={home:{agents:AGENTS,clusters:CLUSTERS},titan:{agents:TITAN_AGENTS,clusters:TITAN_CLUSTERS}};
})();
