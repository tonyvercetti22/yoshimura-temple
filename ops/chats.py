#!/usr/bin/env python3
"""Shows the student's own typed messages from Claude Code chats on this computer. For ops/CASES.md and ops/CONFRONT.md.

Use it only if `readChats` in state/settings is true. It reads ~/.claude/projects, changes nothing, saves nothing, sends nothing.
It shows no answers of Claude and no files. Keys, passwords and mail addresses are hidden in the output.
  python3 -I chats.py list [--days 60] [--from 2027-01-04] [--grep WORDS] [--n 25]     chats, the newest first
  python3 -I chats.py chat ID [--from N] [--to N]                                      the messages of one chat, with numbers and times
Columns: messages = typed in this chat. short = messages of 60 words or fewer that match words like "wrong", "again", "instead". This is a hint for
the search, never a result. minutes = active time, breaks over 30 minutes left out. sum = Claude shortened the chat. Times are the times of this computer.
"""
import datetime as dt, os, re, sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import habits as H  # noqa: E402

HIDE = [re.compile(p) for p in (r"\b(?:sk-|gh[pousr]_|github_pat_|xox[a-z]-|AKIA|AIza|eyJ)[\w.-]{8,}", r"[srp]k_(?:live|test)_\w{8,}", r"\d{8,10}:[\w-]{35,}", r"(?s)-----BEGIN.*?(?:-----END[^\n]*|\Z)", r"(?i)\bbearer\s+\S{12,}", r"(?i)\bbasic\s+[\w+/=]{12,}",
        r"(?i)\b[a-z][a-z0-9+.-]*://[^\s/:@]*:[^\s/]+@\S+", r"(?i)\b(?:password|passwort|pwd)[\"']?\s+(?:(?:is|ist|was)\s+)?[\"']?(?=\S*\d)\S{4,}",
        r"(?i)(?:password|passwort|pwd|token|secret|api.?key)[\w-]*[\"']?\s*(?:\bis\b|[:=])[\s:=>]*\S+", r"(?<![A-Za-z0-9])(?:hf_|glpat-|xapp-|npm_|SG\.|ya29\.)[\w.-]{8,}",
        r"[\w.%+-]{1,64}@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}", r"\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}\b", r"\b(?:\d{4}[ -]){3}\d{4}\b",
        # 01.01.2027: other words in front of a secret, other makers of keys, and any long word with small letters, capitals and digits
        r"(?i)(?:passwd|kennwort|(?:private|account).?key)[\w-]*[\"']?\s*(?:\bis\b|\bist\b|[:=])[\s:=>]*\S+", r"(?i)(?<![A-Za-z])(?:pass|pw)[\"']?\s*[:=][\s:=>]*\S+", r"(?i)(?<![A-Za-z])(?:pass|pw|pin)[\"']?\s*(?:\bis\b|\bist\b|[:=])?[\s:=>]*[\"']?(?=\S*\d)\S{4,}",
        r"(?i)(?<![A-Za-z])cookie[\"']?\s*[:=][^\n]*", r"(?i)(?<![A-Za-z])sig=\S+",
        r"(?i)\b(?:password|passwort|passwd|pwd|kennwort)\s+(?:for|of|to|f\u00fcr|von|vom|zum)\s+(?:[^\s.:]+\s+){1,6}?(?:is|ist|was|lautet)\s*:?\s*\S+|(?i:\bkennwort\s+(?:lautet\s+)?)(?=\S*\d)\S{4,}",
        r"(?<![A-Za-z0-9])(?:GOCSPX-|whsec_|ntn_|lin_api_|gsk_|shp(?:at|ca|pa|ss)_|dckr_pat_|r8_|pplx-)[\w-]{8,}",
        # 02.01.2027: more names of a secret, also Spanish and French, and long hex words
        r"(?i)(?<![^\W_])(?:passphrase|pass.?code|(?:recovery|backup).?code|otp|contrase(?:\u00f1|n\u0303)a|mot\s+de\s+passe)[\"']?(?:(?:\s+(?:is|ist|es|est)\b|\s*[:=])[^\n]*|\s+[\"']?(?=\S*\d)\S{4,})",
        r"(?i)\b(?:password|passwort|passwd|pwd|kennwort)\s+lautet\s*:?\s*\S+", r"(?i)(?<![a-z0-9])[0-9a-f]{32,}",
        r"(?<![A-Za-z0-9_-])(?=[A-Z0-9_-]*[a-z])(?=[a-z0-9_-]*[A-Z])(?=[A-Za-z_-]*\d)[A-Za-z0-9_-]{20,}")]
CARD = re.compile(r"(?<![\w.])(?:\d{13,19}|\d{4}([ -])\d{4}\1\d{4}\1\d{1,7}|\d{4}([ -])\d{6}\2\d{5})(?!\w)")
MOST = 4000                   # signs of one message that show() looks at. It prints 420 at most
AGAIN = re.compile(r"(?i)^(no|nope|wrong|still|try again|again)\b|\b(not what i|i (said|told you|meant|asked)|check again|doesn.?t work|not working|wrong|undo|go back|instead|you (missed|forgot))\b")


def root():
    return os.path.join(os.environ.get("CLAUDE_CONFIG_DIR") or os.path.expanduser("~/.claude"), "projects")


def one_line(t):
    return re.sub(r"\s+", " ", t).strip()


def card(m):
    """A number of 13 to 19 digits with a right check digit is a card number"""
    d = [int(c) for c in reversed(re.sub(r"\D", "", m[0]))]
    return "[hidden]" if sum(d[::2] + [sum(divmod(2 * x, 10)) for x in d[1::2]]) % 10 == 0 else m[0]


def show(t, n):
    """At most n signs of a message, secrets hidden. Only its start is searched: one pasted word of 60,000 signs took 35 seconds"""
    cut, t = len(t) > MOST, t[:MOST]
    for p in HIDE:
        t = p.sub("[hidden]", t)
    t = one_line(CARD.sub(card, t))
    if cut and t.count(" ") > 8:              # the cut can go through a secret, so that no rule knows the rest of it
        t = t.rsplit(" ", 8)[0]
    return t[:n]


def chats(folder=None, days=60):
    """[{id, name, sum, P: [(local time, text)]}], the oldest first. A copied chat counts once."""
    folder, until = folder or root(), dt.datetime.now(dt.timezone.utc)
    since = until - dt.timedelta(days=days)
    found, first, sums = {True: [], False: []}, {}, {}
    for path in sorted(H.files(folder, since)):
        rel = os.path.relpath(path, folder).split(os.sep)
        if len(rel) > 2:                      # a helper, not the student
            continue
        for t, inside, d in H.rows(path, since, until):
            if d.get("isCompactSummary") or d.get("subtype") == "compact_boundary":
                sums[path] = sums.get(path, 0) + (d.get("subtype") == "compact_boundary")
                continue
            for strict in (True, False):
                x = H.typed(d, strict)
                if x is not None and inside:
                    found[strict].append((t, path, d.get("uuid"), x))
    seen = set()
    for t, path, uid, x in sorted(found[bool(found[True])], key=lambda r: (r[0], r[1])):
        if (uid and uid in seen) or (t, x) in seen:
            continue
        seen.update((uid, (t, x)))
        first.setdefault(path, []).append((t.astimezone(), x))
    return [{"id": Path(p).stem[:8], "name": Path(p).parent.name[-30:], "sum": sums.get(p, 0), "P": v} for p, v in first.items()]


def main():
    a = sys.argv[1:]
    opt = {}
    for k in ("--days", "--from", "--to", "--grep", "--n", "--root"):
        if k in a:
            i = a.index(k)
            opt[k] = a[i + 1]
            del a[i:i + 2]
    days = max(1, min(365, int(opt.get("--days", 60))))
    if not a or a[0] not in ("list", "chat") or (a[0] == "chat") != (len(a) == 2):
        sys.exit(__doc__)
    C = chats(opt.get("--root"), days)
    if a[0] == "list":
        g = re.compile(opt["--grep"], re.I) if "--grep" in opt else None
        C = [c for c in C if (not g or any(g.search(x) for _, x in c["P"])) and c["P"][-1][0].date().isoformat() >= opt.get("--from", "")]
        for c in sorted(C, key=lambda c: c["P"][-1][0], reverse=True)[:int(opt.get("--n", 25))]:
            t = [x[0] for x in c["P"]]
            gaps = [(y - x).total_seconds() / 60 for x, y in zip(t, t[1:])]
            short = sum(len(x.split()) <= 60 and bool(AGAIN.search(x)) for _, x in c["P"])
            print(f"{c['id']} {t[0]:%Y-%m-%d} messages {len(t)} short {short} minutes {round(sum(x for x in gaps if x <= 30))} sum {c['sum']} | {show(c['name'], 30)} | {show(c['P'][0][1], 160)}")
        print(f"{len(C)} chats in {days} days")
        return
    hit = [c for c in C if c["id"] == a[1]]
    if not hit:
        sys.exit("no chat with this id in this period")
    for i, (t, x) in enumerate(hit[0]["P"], 1):
        if int(opt.get("--from", 1)) <= i <= int(opt.get("--to", 9999)):
            print(f"{i:3} {t:%Y-%m-%dT%H:%M} {show(x, 420)}")


if __name__ == "__main__":
    main()
