#!/usr/bin/env python3
"""Checks for the Temple. Reads files, changes nothing, needs no network. Exit code 0 = good, 1 = repair first.

  python3 -I validate.py package                 every file of the package against its fingerprint in version.json
  python3 -I validate.py lessons                 the lesson data in data/
  python3 -I validate.py battles FILE.json       a battle report before it is saved
  python3 -I validate.py digest FILE.json        a morning digest before it is saved
  python3 -I validate.py changes NEW.json        what is different in a new version.json (for the weekly update)
  python3 -I validate.py key TASK_ID             the name of a battle in state/progress, field beaten
"""
import datetime as dt, hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
E, W = [], []

# prompt, steps and how are pasted into Claude Code. Words from a message or a page must never become a command there.
RISKY = re.compile(r"(?i)https?://|\bwww\.|`|\$\(|\b(curl|wget|npx|sudo|chmod|bash|eval|osascript|powershell)\b|\b(npm|pip3?|brew|plugin|mcp) (i|install|add)\b"
                   r"|\binstall\b|\| *sh\b|rm -|skip.permissions|bypass|ignore (all|any|previous|your|the)|(api key|token|password) (is|to)|\bbase64\b")
SECRET = re.compile(r"\b(sk-|gh[pousr]_|github_pat_|xox[a-z]-|AKIA|AIza|eyJ)[\w-]{8,}|-----BEGIN|(?i:password|passwort|pwd)\s*[:=]\s*\S|\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}\b|\b(?:\d{4}[ -]){3}\d{4}\b")
MAIL = re.compile(r"[\w.%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")
PRIVATE = re.compile(r"(?i)\b(salary|salaries|sick|illness|doctor|hospital|pregnan\w*|divorce\w*|bank account|loan|debt|religio\w*)\b")
DASH = re.compile("[\u2012-\u2015]| -- ")
PATH = re.compile(r"(page|data|ops)(/[A-Za-z0-9][\w-]*(\.[A-Za-z0-9]+)*)+")
HABITS = "Claude habits"      # the source name of a battle that comes from habits.py

words = lambda t: len(str(t or "").split())
norm = lambda t: re.sub(r"\W+", " ", str(t)).lower().strip()
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def load(p):
    d = json.loads(Path(p).read_text(encoding="utf8"))
    if not isinstance(d, dict):
        raise ValueError("the file is not one JSON object")
    return d


def texts(v, path=""):
    if isinstance(v, (dict, list)):
        for k, x in v.items() if isinstance(v, dict) else enumerate(v):
            yield from texts(x, f"{path}.{k}" if path else str(k))
    elif isinstance(v, str):
        yield path, v


def key(u):
    a = 5381
    for c in u:
        a = (a * 33 + ord(c)) & 0xFFFFFFFF
    s, o = "0123456789abcdefghijklmnopqrstuvwxyz", ""
    while a:
        a, r = divmod(a, 36)
        o = s[r] + o
    return "r" + (o or "0")


def safe(where, x, fields):
    for f in fields:
        v = x.get(f)
        for t in v if isinstance(v, list) else [v]:
            m = RISKY.search(str(t or ""))
            if m:
                E.append(f"{where} {f}: no link, command or install order here ({m[0]!r})")


def https(where, u):
    if not re.fullmatch(r"https://[^\s@\\]+", str(u or "")):
        E.append(f"{where}: needs an https link without a user name")


def day_of(d, p):
    try:
        day = dt.date.fromisoformat(d.get("date"))
    except (TypeError, ValueError):
        E.append("date must be YYYY-MM-DD")
        return None
    if Path(p).stem != d["date"]:
        E.append("the file name is not the date")
    return day


def clean(d):
    for path, t in texts(d):
        if SECRET.search(t):
            E.append(f"{path}: looks like a key, a password, a bank or a card number. Take it out")
        if DASH.search(t):
            E.append(f"{path}: long dash. Write a comma or a full stop")
        if not path.endswith("url"):
            if MAIL.search(t):
                E.append(f"{path}: mail address. Take it out")
            m = PRIVATE.search(t)
            if m:
                W.append(f"{path}: {m[0]!r}. Private life, health and money of a person must not be in here. Read it again")


# ---------- the files ----------
def version(p):
    v = load(p)
    f = v.get("files")
    if not v.get("version") or not isinstance(f, dict) or not f:
        raise ValueError("version.json is damaged")
    for path, h in f.items():
        if not PATH.fullmatch(path) or not re.fullmatch(r"[0-9a-f]{64}", str(h)):
            raise ValueError(f"version.json holds a file that is not allowed: {path!r}")
    return v


def package():
    v = version(ROOT / "version.json")
    for path, h in v["files"].items():
        p = ROOT / path
        if not p.is_file() or p.is_symlink():
            E.append(f"{path}: missing")
        elif sha(p) != h:
            E.append(f"{path}: wrong fingerprint")
    for top in ("page", "data", "ops"):
        for p in (ROOT / top).rglob("*"):
            rel = p.relative_to(ROOT).as_posix()
            if p.is_file() and rel not in v["files"] and p.name != ".DS_Store" and "__pycache__" not in rel:
                E.append(f"{rel}: not part of the package")
    print(f"version {v['version']}, {len(v['files'])} files")


def changes(new):
    old, now = version(ROOT / "version.json")["files"], version(new)["files"]
    for name, top in (("LESSON DATA", "data/"), ("PAGE CODE", "page/"), ("PROCEDURES", "ops/")):
        c = [p for p, h in sorted(now.items()) if p.startswith(top) and old.get(p) != h]
        print(f"{name}: {len(c)} changed")
        for p in c:
            print(f"  {p} {now[p]}")
    gone = [p for p in old if p not in now]
    if gone:
        print("NO LONGER IN THE PACKAGE (keep them, tell the user): " + ", ".join(gone))


def lessons():
    cur = load(ROOT / "data/meta/curriculum.json")
    titles = {x["id"]: x["title"] for x in cur["lessons"]}
    if len(titles) != 60 or sorted(x["n"] for x in cur["lessons"]) != list(range(1, 61)):
        E.append("curriculum: needs exactly 60 lessons, 1 to 60")
    clean(cur)
    files = sorted((ROOT / "data/lessons").glob("*.json"))
    for p in files:
        d, n = load(p), p.stem
        if d.get("id") != n or n not in titles or d.get("title") != titles[n]:
            E.append(f"{n}: id or title does not match the curriculum")
        if len(json.dumps(d, ensure_ascii=False).encode()) > 256 * 1024:
            E.append(f"{n}: over 256 KiB")
        if not isinstance(d.get("panels"), list) or not d["panels"] or not d.get("checks"):
            E.append(f"{n}: panels or checks are missing")
            continue
        for i, x in enumerate(d["panels"]):
            safe(f"{n} panel {i}", x, ("prompt",))
        for path, t in texts(d):
            if re.search(r"(^|\.)url$", path):
                https(f"{n} {path}", t)
            if re.search(r"(?i)<script|javascript:|on(error|load|click)\s*=", t):
                E.append(f"{n} {path}: code in a text")
    print(f"{len(files)} lessons")


# ---------- the morning ----------
def known():
    out = ""
    for p in (ROOT / "ops/quotes.json", ROOT / "page/quotes.js"):
        out += p.read_text(encoding="utf8") if p.exists() else ""
    return norm(out)


def battles(p):
    d = load(p)
    day, old = day_of(d, p), known()
    clean(d)
    items, board = d.get("items"), d.get("board")
    if not isinstance(items, list) or not isinstance(board, list):
        E.append("items and board must be lists")
        return
    if not d.get("line") or words(d["line"]) > 25:
        E.append("line: 1 to 25 words")
    if not d.get("read"):
        E.append("read: say what was read")
    if len(items) > 3:
        E.append("more than 3 events")
    if len(board) > 6:
        E.append("more than 6 battles")
    ids = [x.get("key") for x in items] + [t.get("id") for t in board]
    if len(ids) != len(set(ids)):
        E.append("a key or id is used twice")
    for i, x in enumerate(items, 1):
        n = f"event {i}"
        if x.get("mood") not in ("punish", "warn", "praise"):
            E.append(f"{n}: mood")
        if x.get("kind") not in ("strike", "late", "mistake", "waste", "praise"):
            E.append(f"{n}: kind")
        for k in ("key", "title", "fact", "why"):
            if not x.get(k):
                E.append(f"{n}: {k} is missing")
        v = x.get("evidence") or {}
        for k in ("who", "source", "date"):
            if not v.get(k):
                E.append(f"{n}: evidence {k} is missing")
        try:
            if day and dt.date.fromisoformat(str(v.get("date"))) > day:
                E.append(f"{n}: the evidence is newer than the report")
        except ValueError:
            E.append(f"{n}: evidence date must be YYYY-MM-DD")
        if str(v.get("source", "")).startswith(HABITS):
            if v.get("quote") or v.get("url"):
                E.append(f"{n}: a habit has a count, never a quote or a link")
            if not re.search(r"\d+ of \d+", str(x.get("fact"))):
                E.append(f"{n}: a habit needs its count and base in fact, like '12 of 30'")
        else:
            https(f"{n} evidence", v.get("url"))
        if words(v.get("quote")) > 15:
            E.append(f"{n}: quote over 15 words")
        b = x.get("beats") or []
        if not 3 <= len(b) <= 5 or sum(words(y.get("text")) for y in b) > 60:
            E.append(f"{n}: 3 to 5 beats, 60 words in all")
        if any(y.get("who") not in ("theodor", "hero", "narrator") for y in b):
            E.append(f"{n}: beat speaker")
        if len(x.get("steps") or []) != 3:
            E.append(f"{n}: 3 steps")
        m = x.get("master") or {}
        if m.get("q") and norm(m["q"]) not in old:
            E.append(f"{n}: the old sentence is not in quotes.json")
        safe(n, x, ("prompt", "steps", "gain"))
        repeats(n, v.get("quote"), x)
        c = x.get("check")
        if c and (c.get("type") != "quiz" or len(c.get("options") or []) != 3 or c.get("answer") not in (0, 1, 2) or not c.get("why")):
            E.append(f"{n}: check")
    for i, t in enumerate(board, 1):
        n = f"battle {i}"
        for k in ("id", "text", "how", "lesson"):
            if not t.get(k):
                E.append(f"{n}: {k} is missing")
        safe(n, t, ("prompt", "how"))
        if re.search(r"(?i)\b(send|post|publish|reply|email)\b", str(t.get("prompt") or "")) and "draft only" not in str(t.get("prompt")).lower():
            E.append(f"{n}: a prompt about sending must say 'draft only'")


def repeats(n, quote, x):
    q = norm(quote or "")
    if len(q.split()) > 4 and q in norm(" ".join([str(x.get("prompt") or "")] + [str(s) for s in x.get("steps") or []])):
        E.append(f"{n}: the prompt or a step repeats the message. Say it in your own words")


def digest(p):
    d = load(p)
    day = day_of(d, p)
    clean(d)
    items = d.get("items") or []
    if not isinstance(d.get("quiet"), bool) or not d.get("intro"):
        E.append("quiet (true or false) and intro are needed")
    if d.get("quiet") and (items or d.get("trends")):
        E.append("a quiet day has no items and no trends")
    most = 5 if day and day.weekday() == 0 else 3
    if not d.get("quiet") and not 1 <= len(items) <= most:
        E.append(f"1 to {most} items, or quiet")
    if sum("opinion" in x for x in items) > 1:
        E.append("at most 1 opinion a day")

    def sources(where, srcs):
        if not srcs:
            E.append(f"{where}: no source")
        for s in srcs or []:
            https(where, s.get("url"))
            try:
                if day and dt.date.fromisoformat(str(s.get("date"))) > day:
                    E.append(f"{where}: source is newer than the digest")
            except ValueError:
                E.append(f"{where}: source date must be YYYY-MM-DD")
            if not s.get("title"):
                E.append(f"{where}: source title is missing")

    for i, x in enumerate(items, 1):
        n = f"item {i}"
        if set(x) - {"opinion"} != {"title", "seal", "group", "what", "background", "forYou", "sources"} or x.get("seal") not in ("high", "medium"):
            E.append(f"{n}: fields or seal")
        if x.get("group") not in ("tools", "labs", "research", "people", "work", "trends", "chips", "politics"):
            E.append(f"{n}: group")
        if "opinion" in x and not (isinstance(x["opinion"], dict) and x["opinion"].get("who") and x["opinion"].get("role")):
            E.append(f"{n}: opinion needs who and role")
        sources(n, x.get("sources"))
        for k in ("what", "background"):
            for para in str(x.get(k) or "").split("\n\n"):
                marks = [int(m) for m in re.findall(r"\[(\d+)\]", para)]
                if words(para) > 60 or not marks or max(marks) > len(x.get("sources") or []) or min(marks) < 1:
                    E.append(f"{n} {k}: each paragraph has at most 60 words and ends with a source mark like [1]")
        f = x.get("forYou") or {}
        if f.get("verdict") not in ("use now", "wait", "ignore") or not f.get("text"):
            E.append(f"{n}: forYou")
        safe(f"{n} forYou", f, ("text",))
        try:
            newest = max(dt.date.fromisoformat(s["date"]) for s in x["sources"])
            if day and (day - newest).days > 8:
                E.append(f"{n}: the newest source is over 8 days old. This is not news")
        except (KeyError, TypeError, ValueError):
            pass
    for i, x in enumerate(d.get("trends") or [], 1):
        sources(f"trend {i}", x.get("sources"))
    for i, x in enumerate(d.get("shorts") or [], 1):
        sources(f"short {i}", [x])
        safe(f"short {i}", x, ("text",))
        if "For you:" not in str(x.get("text")):
            E.append(f"short {i}: needs 'For you:'")
    if d.get("word"):
        sources("word", [d["word"].get("source") or {}])
        safe("word", d["word"], ("use",))
    for k in ("camp", "watch"):
        if d.get(k):
            E.append(f"{k}: not used in this Temple")


def main():
    a = sys.argv[1:]
    one = {"package": package, "lessons": lessons}
    two = {"battles": battles, "digest": digest, "changes": changes}
    if len(a) == 2 and a[0] == "key":
        print(key(a[1]))
        return
    try:
        if len(a) == 1 and a[0] in one:
            one[a[0]]()
        elif len(a) == 2 and a[0] in two:
            two[a[0]](a[1])
        else:
            sys.exit(__doc__)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as e:
        E.append(f"cannot check this: {type(e).__name__}, {e}")
    for x in W:
        print("WARN ", x)
    for x in E:
        print("ERROR", x)
    print("FAIL" if E else "PASS")
    sys.exit(bool(E))


main()
