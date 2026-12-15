"""Checks the kit before it reaches a team. Run: python -I tests/check_kit.py   (Python 3.10+, no packages needed)

1. Every agent in kit/.kiro/agents has frontmatter with name, description, tools, a welcomeMessage and permission rules,
   and every file:// resource it names exists in the kit.
2. Every hook is valid: .kiro/hooks/*.kiro.hook (Kiro IDE 1.x and Kiro CLI v3, the format AI-DLC 2.12 ships) and
   compat/kiro-cli-v2/hooks/*.json (Kiro CLI V2), with the same hooks in both.
3. The two blocking hooks block what they must and let placeholders through (they are run, not just read).
4. Every steering file's frontmatter (when present) uses a known inclusion mode, with its required fields.
6. The harness script records events with secrets masked, and the context budget holds.
7. The AI-DLC plugin manifest is valid and every file it contributes is owned by the plugin.
5. Nothing in the repository names the client, app or people the kit was generalised from. The names are kept here
   only as SHA-256 hashes, so this file does not leak them either. Add a hash: python3 -c "import hashlib;print(hashlib.sha256(b'name').hexdigest())"
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KIRO = ROOT / "kit" / ".kiro"
TRIGGERS = {"PromptSubmit", "UserPromptSubmit", "Stop", "AgentStop", "SessionStart", "SessionEnd", "PreToolUse", "PostToolUse", "PermissionRequest",
            "PostFileSave", "PostFileCreate", "PostFileDelete", "PreCompact", "PostCompact", "PreTaskExecution", "PostTaskExecution"}
NEVER = {
    "285531c0ae369a0afc95e34084a348d133f85f8005b701a8de5fe15f4b08be6b",
    "98d74b5bcffdd9b944533cb31da24d45d971a8e8e0a872ab7b7d56675fe238e6",
    "27d47fd34ff9117c761cb8bc9061f072fa330cdd31a7656e4feeda01749a9b38",
    "ec0f72f19ff3a714d17865df9a91e38b1387f3595989b82d1350fb98b6db6469",
    "b04fe46e889ca0e74daf22c059a3925a7038f8276155b2634d933a16915137fb",
    "eeb9f688c485529e1c2677dc638f3396d34d74bc8ffa40b8b6389da485abe1ac",
    "78c50fa41383eee71291d6296a27b1711588aac97bb56e880777644ba39001a4",
    "0f48815642cf85df1594043dea06df0a65693c15565fa4afb89a71b3459f01c4",
    "d9082bdcf7eaf584e640203ff313a74a401cab4bc2167979eedc76a0019c0334",
    "e79a57d0c3c8cd13db348272a9515fb1224b65885f93d74ff8b91073c4eb5637",
    "be8f25725d1dd4fc2cbc9ea4d717e68875a1a89447346159f1349243e133026f",
}
SKIP_DIRS = {".git", "node_modules", "_site", "reports", "screenshots", "__pycache__"}
errors: list[str] = []


def frontmatter(text: str) -> dict[str, str] | None:
    if not text.startswith("---\n"):
        return None
    block = text[4:text.index("\n---", 4)]
    out: dict[str, str] = {}
    for line in block.splitlines():
        m = re.match(r"^([A-Za-z]+):\s*(.*)$", line)
        if m:
            out[m.group(1)] = m.group(2).strip()
    out["_raw"] = block
    return out


def check_agents() -> None:
    agents = sorted((KIRO / "agents").glob("*.md"))
    if not agents:
        errors.append("no agents found")
    for f in agents:
        fm = frontmatter(f.read_text(encoding="utf-8"))
        if fm is None:
            errors.append(f"{f.name}: no frontmatter")
            continue
        for key in ("name", "description", "tools", "welcomeMessage", "permissions"):
            if key not in fm:
                errors.append(f"{f.name}: missing {key}")
        if fm.get("name") != f.stem:
            errors.append(f"{f.name}: name '{fm.get('name')}' differs from the file name")
        for res in re.findall(r"file://([\w./-]+)", fm["_raw"]):
            if not (KIRO.parent / res).exists():
                errors.append(f"{f.name}: resource {res} does not exist")
        if "fs_write" not in fm["_raw"]:
            errors.append(f"{f.name}: no fs_write rule (every agent states what it may write)")


WHEN = {"promptSubmit", "agentStop", "preToolUse", "postToolUse", "fileEdited", "fileCreated", "fileDeleted", "userTriggered"}
COMPAT = ROOT / "kit" / "compat" / "kiro-cli-v2" / "hooks"


def check_hooks() -> None:
    ide = sorted((KIRO / "hooks").glob("*.kiro.hook"))
    for f in ide:
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            errors.append(f"{f.name}: invalid JSON ({e})")
            continue
        if d.get("when", {}).get("type") not in WHEN:
            errors.append(f"{f.name}: unknown when.type {d.get('when', {}).get('type')}")
        if d.get("when", {}).get("type", "").startswith("file") and not d["when"].get("patterns"):
            errors.append(f"{f.name}: file hooks need when.patterns")
        if not (d.get("then", {}).get("type") == "runCommand" and d["then"].get("command")) and d.get("then", {}).get("type") != "askAgent":
            errors.append(f"{f.name}: then needs runCommand+command or askAgent")
    if {f.name[:-10] for f in ide} != {f.stem for f in COMPAT.glob("*.json")}:
        errors.append("hooks: .kiro/hooks and compat/kiro-cli-v2/hooks must hold the same hooks")
    if list((KIRO / "hooks").glob("*.json")):
        errors.append("hooks: put Kiro CLI V2 (.json) hooks in kit/compat/kiro-cli-v2/hooks, not .kiro/hooks")
    for f in sorted(COMPAT.glob("*.json")):
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            errors.append(f"{f.name}: invalid JSON ({e})")
            continue
        if data.get("version") != "v1":
            errors.append(f"{f.name}: version must be v1")
        for h in data.get("hooks", []):
            if h.get("trigger") not in TRIGGERS:
                errors.append(f"{f.name}: unknown trigger {h.get('trigger')}")
            act = h.get("action", {})
            if not (act.get("type") == "command" and act.get("command")) and not (act.get("type") == "agent" and act.get("prompt")):
                errors.append(f"{f.name}: action needs type command+command or agent+prompt")


def run_hook(name: str, payload: str) -> int:
    ide = json.loads((KIRO / "hooks" / f"{name}.kiro.hook").read_text(encoding="utf-8"))["then"]["command"]
    v2 = json.loads((COMPAT / f"{name}.json").read_text(encoding="utf-8"))["hooks"][0]["action"]["command"]
    if ide != v2:
        errors.append(f"hook {name}: the .kiro.hook and Kiro CLI V2 commands differ")
    return subprocess.run(["sh", "-c", ide], input=payload, text=True, capture_output=True).returncode


def check_hook_behaviour() -> None:
    if sys.platform == "win32":
        return
    cases = [
        ("block-credentials-in-files", 'export APP_USER_PASSWORD="hunter2secret"', 2),
        ("block-credentials-in-files", "FARM_KEY: 'a1b2c3d4e5f6'", 2),
        ("block-credentials-in-files", "-----BEGIN RSA PRIVATE KEY-----", 2),
        ("block-credentials-in-files", "APP_USER_PASSWORD=<password>", 0),
        ("block-credentials-in-files", "const key = process.env.FARM_KEY;", 0),
        ("block-credentials-in-files", "FARM_KEY: ${FARM_KEY}", 0),
        ("block-app-binaries-in-git", "git add mobile/apps/App.apk", 2),
        ("block-app-binaries-in-git", "git add -A", 2),
        ("block-app-binaries-in-git", "git add mobile/src/steps/signIn.steps.ts", 0),
    ]
    for hook, payload, want in cases:
        got = run_hook(hook, payload)
        if got != want:
            errors.append(f"hook {hook}: exit {got} for {payload!r}, expected {want}")


def check_steering() -> None:
    for f in sorted((KIRO / "steering").glob("*.md")):
        fm = frontmatter(f.read_text(encoding="utf-8"))
        if fm is None:
            continue
        mode = fm.get("inclusion", "always")
        if mode not in {"always", "fileMatch", "manual", "auto"}:
            errors.append(f"{f.name}: unknown inclusion {mode}")
        if mode == "fileMatch" and "fileMatchPattern" not in fm:
            errors.append(f"{f.name}: fileMatch needs fileMatchPattern")
        if mode == "auto" and not ("name" in fm and "description" in fm):
            errors.append(f"{f.name}: auto needs name and description")


def check_names() -> None:
    for f in ROOT.rglob("*"):
        if not f.is_file() or SKIP_DIRS & set(f.relative_to(ROOT).parts) or f.suffix in {".png", ".jpg", ".woff", ".ico"}:
            continue
        if f.name == "package-lock.json":
            continue
        try:
            text = f.read_text(encoding="utf-8").lower()
        except UnicodeDecodeError:
            continue
        words = re.findall(r"[a-z0-9]+", text)
        grams = set(words) | {f"{a} {b}" for a, b in zip(words, words[1:])}
        if any(hashlib.sha256(g.encode()).hexdigest() in NEVER for g in grams):
            errors.append(f"{f.relative_to(ROOT)}: names the client, app or people the kit was generalised from")


def check_harness() -> None:
    import tempfile
    harness = str(KIRO / "harness" / "qz-harness.js")
    with tempfile.TemporaryDirectory() as tmp:
        def run(*args: str, stdin: str = "{}") -> subprocess.CompletedProcess:
            return subprocess.run(["node", harness, *args], input=stdin, text=True, capture_output=True, cwd=tmp)
        run("turn", stdin='{"prompt":"run smoke"}')
        run("tool", stdin='{"tool_name":"shell","tool_input":{"command":"export APP_USER_PASSWORD=hunter2secret; npm run test:android"}}')
        run("stop")
        log = "".join(p.read_text() for p in (Path(tmp) / ".kiro" / "harness" / "audit").glob("*.jsonl"))
        if "hunter2secret" in log or "run smoke" in log:
            errors.append("harness: the audit log kept a secret or prompt text")
        if log.count("\n") != 4:
            errors.append(f"harness: expected 4 audit events, got {log.count(chr(10))}")
        import shutil
        shutil.copy(KIRO / "harness" / "value.json", Path(tmp) / ".kiro" / "harness" / "value.json")
        run("tool", stdin='{"tool_name":"fs_write","tool_input":{"path":"mobile/src/features/sign-in.feature"}}')
        run("decision", "--what", "Android only", "--why", "no macOS runner APP_PASSWORD=s3cr3tval", "--q", "iOS?", "--a", "next sprint")
        w = run("why", "android")
        if "no macOS runner" not in w.stdout or "s3cr3tval" in w.stdout:
            errors.append("harness why: decision not found, or a secret was kept")
        run("checkpoint", "--name", "t1", "--done", "step 1", "--next", "step 2")
        if "Next: step 2" not in run("resume", "t1").stdout:
            errors.append("harness resume: checkpoint not restored")
        v = run("value", "--json")
        try:
            val = json.loads(v.stdout)
            if val["activities"]["scenario"]["units"] != 1 or val["effort"]["manual_estimate_hours"] <= 0:
                errors.append("harness value: a feature-file write was not counted as work produced")
        except (ValueError, KeyError) as e:
            errors.append(f"harness value: {e}: {v.stderr[:200]}")
    r = subprocess.run(["node", harness, "budget", "--max", "6000"], text=True, capture_output=True, cwd=ROOT / "kit")
    if r.returncode != 0:
        errors.append(f"harness budget: {r.stderr.strip() or r.stdout.strip()}")


def check_a11y() -> None:
    """The a11y checker flags an unnamed, too-small Android control and passes a good one."""
    import tempfile
    script = ROOT / "kit" / "mobile" / "scripts" / "a11y-check.js"
    bad = '<hierarchy><node class="x.ImageButton" resource-id="id/close" clickable="true" bounds="[0,0][60,60]"/></hierarchy>'
    good = '<hierarchy><node class="x.Button" text="Sign in" clickable="true" bounds="[0,0][400,160]"/></hierarchy>'
    with tempfile.TemporaryDirectory() as tmp:
        for name, xml, want in (("bad", bad, 1), ("good", good, 0)):
            f = Path(tmp) / f"{name}.xml"
            f.write_text(xml, encoding="utf-8")
            r = subprocess.run(["node", str(script), str(f), "--json"], text=True, capture_output=True)
            if r.returncode != want:
                errors.append(f"a11y-check: {name} sample exited {r.returncode}, expected {want}")
            elif name == "bad" and {i["rule"] for i in json.loads(r.stdout)["issues"]} != {"no-accessible-name", "small-touch-target"}:
                errors.append("a11y-check: bad sample did not report both rules")


def check_effectiveness() -> None:
    """Code map, impact selection and bench run on the starter and give sane numbers."""
    mobile = ROOT / "kit" / "mobile"
    script = str(mobile / "scripts" / "qz-index.js")
    r = subprocess.run(["node", script, "bench"], text=True, capture_output=True, cwd=mobile)
    try:
        b = json.loads((mobile / "reports" / ".qz" / "bench.json").read_text(encoding="utf-8"))
        if r.returncode or b["context"]["after_tokens"] >= b["context"]["before_tokens"] or b["impact"]["scenarios_total"] < 1:
            errors.append("bench: code map is not smaller than the source, or no scenarios found")
        if "byA11y(sign-in-button)" not in (mobile / "reports" / ".qz" / "index.md").read_text(encoding="utf-8"):
            errors.append("index: page-object locators missing from the code map")
    except (OSError, ValueError, KeyError) as e:
        errors.append(f"bench: {e} {r.stderr[:200]}")
    i = subprocess.run(["node", script, "impact", "--files", "src/steps/signIn.steps.ts", "--json"], text=True, capture_output=True, cwd=mobile)
    try:
        imp = json.loads(i.stdout)
        if not 0 < imp["selected"] < imp["total"]:
            errors.append(f"impact: a steps-only change should select some but not all scenarios ({imp['selected']}/{imp['total']})")
    except (ValueError, KeyError) as e:
        errors.append(f"impact: {e} {i.stderr[:200]}")


def check_plugin() -> None:
    plugin = ROOT / "kit" / "aidlc-plugin" / "qz-mobile-test"
    manifest = json.loads((plugin / ".aidlc-plugin" / "plugin.json").read_text(encoding="utf-8"))
    name = manifest.get("name")
    if name != plugin.name or name.startswith("aidlc") or not re.fullmatch(r"\d+\.\d+\.\d+", manifest.get("version", "")):
        errors.append("plugin: name must match its folder, not start with aidlc, and version must be semver")
    for key, sub in manifest["aidlc"]["contributes"].items():
        if (sub != "contributions/" if key == "overlays" else sub != f"{key}/") or not (plugin / sub).is_dir():
            errors.append(f"plugin: contributes.{key} must be the canonical path and exist")
    for f in list((plugin / "agents").glob("*.md")) + list((plugin / "contributions").rglob("*.md")):
        fm = frontmatter(f.read_text(encoding="utf-8")) or {}
        if fm.get("plugin") != name:
            errors.append(f"plugin: {f.relative_to(plugin)} must say plugin: {name}")


for check in (check_agents, check_hooks, check_hook_behaviour, check_steering, check_harness, check_a11y, check_effectiveness, check_plugin, check_names):
    check()
if errors:
    print("FAIL\n" + "\n".join(f"  - {e}" for e in errors))
    sys.exit(1)
print("PASS: agents, hooks, steering, harness, a11y, plugin and names checked")
