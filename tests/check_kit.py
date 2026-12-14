"""Checks the kit before it reaches a team. Run: python -I tests/check_kit.py   (Python 3.10+, no packages needed)

1. Every agent in kit/.kiro/agents has frontmatter with name, description, tools, a welcomeMessage and permission rules,
   and every file:// resource it names exists in the kit.
2. Every hook file is valid JSON with version v1, a known trigger and a command or agent action.
3. The two blocking hooks block what they must and let placeholders through (they are run, not just read).
4. Every steering file's frontmatter (when present) uses a known inclusion mode, with its required fields.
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
TRIGGERS = {"PromptSubmit", "Stop", "AgentStop", "SessionStart", "SessionEnd", "PreToolUse", "PostToolUse", "PermissionRequest",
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
        for res in re.findall(r"file://\.kiro/([\w./-]+)", fm["_raw"]):
            if not (KIRO / res).exists():
                errors.append(f"{f.name}: resource .kiro/{res} does not exist")
        if "fs_write" not in fm["_raw"]:
            errors.append(f"{f.name}: no fs_write rule (every agent states what it may write)")


def check_hooks() -> None:
    for f in sorted((KIRO / "hooks").glob("*.json")):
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
    cmd = json.loads((KIRO / "hooks" / f"{name}.json").read_text(encoding="utf-8"))["hooks"][0]["action"]["command"]
    return subprocess.run(["sh", "-c", cmd], input=payload, text=True, capture_output=True).returncode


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


for check in (check_agents, check_hooks, check_hook_behaviour, check_steering, check_names):
    check()
if errors:
    print("FAIL\n" + "\n".join(f"  - {e}" for e in errors))
    sys.exit(1)
print("PASS: agents, hooks, steering and names checked")
