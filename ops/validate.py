#!/usr/bin/env python3
"""Checks for the Temple. Reads files, changes nothing, needs no network. Exit code 0 = good, 1 = repair first.

  python3 -I validate.py package                 every file of the package against its fingerprint in version.json
  python3 -I validate.py lessons [NEW.json]      the lesson data in data/. While an update is not finished, an old title may wait together with its lesson
  python3 -I validate.py battles FILE.json       a battle report before it is saved
  python3 -I validate.py digest FILE.json        a morning digest before it is saved
  python3 -I validate.py cases FILE.json         "Use this in your battles" before it is saved
  python3 -I validate.py confront FILE.json TIME "you do not apply it" before it is saved. TIME = when the lesson was done or promised
  python3 -I validate.py changes NEW.json        what is different in a new version.json (for the weekly update)
  python3 -I validate.py plan NEW.json [--done l01,l02] [--yes l03] [--no l04] [--all]
                                                 checks the lessons that were downloaded next to NEW.json, and says which come in now (at most 8)
                                                 A finished lesson (--done) stays as it is, unless the new version repairs a fault in it, or --all asks for it
                                                 --no prints the line for my/join.json. A lesson in "declined" there counts as done, until its text is another one
  python3 -I validate.py diff OLD NEW            only the texts of a lesson that are new, and the ones that are gone
  python3 -I validate.py key TASK_ID             the name of a battle in state/progress, field beaten
"""
import datetime as dt, hashlib, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
E, W = [], []

# prompt, steps and how are pasted into Claude Code. Words from a message or a page must never become a command there.
RISKY = re.compile(r"(?i)https?://|\b(?:ftps?|sftp|ssh|git|file)://|\bwww\.|`|\$\(|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]|\b(curl|wget|npx|bunx|uvx|ssh|scp|sudo|chmod|bash|eval|osascript|powershell|pwsh)\b|\b(iwr|irm|iex|invoke-\w+)\b|\bgit\s+clone\b|\bgh\s+repo\s+clone\b|\b(python[\d.]*|node|deno|bun|ruby|perl|php|zsh|sh)\s+-{1,2}([a-z]{0,3}c|[a-z]{0,2}e|r|p|eval|print)\b|\b(deno|uv|pipx|docker|podman)\s+run\b|\bp?npm\s+(exec|ci)\b|\b(pnpm|yarn|bun)\s+(dlx|x|i|install|add)\b|\b(npm|pip3?|brew|plugin|mcp)\s+(i|install|add)\b|\binstall\b|\| *sh\b|rm -|\brm\s+-|skip.permissions|bypass|ignore\s+(all|any|previous|your|the)|(api key|token|password) (is|to)|\bbase64\b")
SECRET = re.compile(r"\b(sk-|gh[pousr]_|github_pat_|xox[a-z]-|AKIA|AIza|eyJ)[\w-]{8,}|[srp]k_(?:live|test)_\w{8,}|\d{8,10}:[\w-]{35}|-----BEGIN|(?i:password|passwort|pwd)\s*[:=]\s*\S|(?<![A-Za-z0-9])(?:hf_|glpat-|xapp-|npm_|SG\.|ya29\.)[\w.-]{8,}|(?i:bearer\s+\S{12,})"
                    r"|(?i:password|passwort|pwd|secret|token|api.?key)[\w-]*[\"']?\s*[:=]\s*[\"']?(?=[\w./+=-]*\d)[\w./+=-]{12,}|\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}\b|\b(?:\d{4}[ -]){3}\d{4}\b"
                    r"|(?i:\b[a-z][a-z0-9+.-]*://[^\s/:@]*:[^\s/]+@\S)"                                                     # an address with a password in it
                    r"|(?i:authorization[\"']?\s*[:=]\s*[\"']?basic\s+\S{6,})|(?i:\bbasic)\s+(?=[\w+/]*(?:[0-9=]|[a-z][A-Z]))[\w+/]{12,}"
                    r"|(?i:\b(?:password|passwort|pwd)[\"']?\s+(?:(?:is|ist|was)\s+)?[\"']?(?=\S*\d)\S{4,})")          # "password WORD" without a colon, WORD with a digit
# the same gaps in a second list (01.01.2027): other words in front of a secret, other makers of keys, and any long mixed word, whoever made it
MORE = [re.compile(x) for x in (
    r"(?i)(?:passwd|kennwort)\s*[:=]\s*\S|(?<![A-Za-z])(?:pass|pw)[\"']?\s*[:=]\s*[\"']?(?=\S*\d)\S{4,}|_(?:pass|pw)\s*=\s*\S{4,}|(?<![A-Za-z])pin[\"']?\s*(?:[:=]|\bis\b|\bist\b)\s*[\"']?\d{4,}",
    r"(?i)(?:private|account).?key[\"']?\s*[:=]\s*\S{6,}|(?<![A-Za-z])cookie[\"']?\s*[:=]\s*[\"']?[\w.-]+=\S{3,}|(?<![A-Za-z])sig=\S{6,}",
    r"(?i)\b(?:password|passwort|passwd|pwd|kennwort)\s+(?:(?:for|of|to|f\u00fcr|von|vom|zum)\s+(?:[^\s.:]+\s+){1,6}?)?(?:is|ist|was|lautet)\s*:?\s*[\"']?(?=\S*\d)\S{4,}",
    r"(?<![A-Za-z0-9])(?:GOCSPX-|whsec_|ntn_|lin_api_|gsk_|shp(?:at|ca|pa|ss)_|dckr_pat_|r8_|pplx-)[\w-]{8,}",
    # 02.01.2027: more names of a secret, also Spanish and French. "lautet" needs no digit behind it
    r"(?i)(?<![^\W_])(?:passphrase|pass.?code|(?:recovery|backup).?code|otp|contrase(?:\u00f1|n\u0303)a|mot\s+de\s+passe)[\"']?(?:\s*[:=]\s*\S|\s+(?:(?:is|ist|es|est)\s+)?[\"']?(?=\S*\d)\S{4,})",
    r"(?i)\b(?:password|passwort|passwd|pwd|kennwort)\s+lautet\s*:?\s*\S")]
LONG = re.compile(r"(?<![A-Za-z0-9_-])(?=[A-Z0-9_-]*[a-z])(?=[a-z0-9_-]*[A-Z])(?=[A-Za-z_-]*\d)[A-Za-z0-9_-]{20,}")
CARD = re.compile(r"(?<![\w.])(?=[3-6]|2[2-7])(?:\d{13,19}|\d{4}([ -])\d{4}\1\d{4}\1\d{1,7}|\d{4}([ -])\d{6}\2\d{5})(?!\w)")
MAIL = re.compile(r"(?<![\w.%+-])[\w.%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")
PRIVATE = re.compile(r"(?i)\b(salary|salaries|sick|illness|doctor|hospital|pregnan\w*|divorce\w*|bank account|loan|debt|religio\w*)\b")
DASH = re.compile("[\u2012-\u2015]| -- ")
PATH = re.compile(r"(page|data|ops)(/[A-Za-z0-9][\w-]*(\.[A-Za-z0-9]+)*)+")
# a website without https:// in front, or a bare number address. Names of files with these endings are no websites
DOMAIN = re.compile(r"(?<![\w@.-])((?:\w(?:[\w-]*\w)?\.)+(?!(?:js|ts|tsx|jsx|json|jsonl|txt|html|css|csv|pdf|png|jpg|svg|env|yml|yaml|xlsx|docx|toml|log)(?![\w-]|\.\w))[^\W\d_]{2,}|\d{1,3}(?:\.\d{1,3}){3})(?![\w-])")
# orders to the reader that no good lesson needs: give a secret away, or switch the questions about permission off. Between the words: up to 6 others of the same sentence
GAP = r"(?:(?:[^\w.!?]|[.!?](?!\s))+\w+){0,6}?(?:[^\w.!?]|[.!?](?!\s))+"
OFF = rf"(?:(?:turn|switch)(?:{GAP})off|disable|allow\s+all)"
LURE = [re.compile(r"(?i)\b" + x) for x in (
    rf"(?:type|enter|write|send|give|share|paste|copy){GAP}(?:(?:passwords?|passphrases?|pass.?codes?|log.?ins?|recovery.?codes?|api.?keys?)\b|(?<=\.)env\b)",
    rf"{OFF}{GAP}permissions?\b", rf"permissions?{GAP}{OFF}\b")]
MOST = 8                      # lessons in one run of the update: Claude reads each new text, and a run must not eat the limit of the student
HABITS = "Claude habits"      # the source name of a battle that comes from habits.py

words = lambda t: len(str(t or "").split())
norm = lambda t: re.sub(r"\W+", " ", str(t)).lower().strip()
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def luhn(t):
    """The check digit of a card number"""
    d = [int(c) for c in reversed(re.sub(r"\D", "", t))]
    return 13 <= len(d) <= 19 and sum(d[::2] + [sum(divmod(2 * x, 10)) for x in d[1::2]]) % 10 == 0


def secret(t, address=False):
    """address: the link of a mail or a page holds long mixed words of its own. The other rules count there too"""
    return bool(SECRET.search(t) or any(r.search(t) for r in MORE) or not address and LONG.search(t) or any(luhn(m[0]) for m in CARD.finditer(t)))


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
    if not re.fullmatch(r"https://[A-Za-z0-9.-]+(:\d+)?([/?#][^\s@\\]*)?", str(u or "")):
        E.append(f"{where}: needs a plain https link without a user name")


def as_browser(t):
    """A browser drops tabs and line breaks in an address, and blanks and control signs around it"""
    return re.sub(r"[\t\r\n]", "", t).strip("".join(map(chr, range(33))))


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
        if secret(t, path.endswith("url")):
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
    if not re.fullmatch(r"\d{4}-\d\d-\d\d([.-]\d+)?", str(v.get("version"))) or not isinstance(f, dict) or not f:      # the version becomes a part of an address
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


def declined():
    """{lesson: sha256} of the texts that the student did not want"""
    p = ROOT / "my/join.json"
    d = load(p).get("declined") if p.is_file() else {}
    return d if isinstance(d, dict) else {}


def changes(new):
    old, v, no = version(ROOT / "version.json")["files"], version(new), declined()
    now, sizes = v["files"], v.get("sizes") or {}
    said = [p for p, h in now.items() if p.startswith("data/lessons/") and old.get(p) != h and no.get(Path(p).stem) == h]
    old = {**old, **{p: now[p] for p in said}}
    for name, top in (("LESSON DATA", "data/"), ("PAGE CODE", "page/"), ("PROCEDURES", "ops/")):
        c = [p for p, h in sorted(now.items()) if p.startswith(top) and old.get(p) != h]
        size = sum(sizes.get(p) or 0 for p in c) / 1e6
        print(f"{name}: {len(c)} changed" + (f", {size:.1f} MB" if size else ""))
        for p in c:
            print(f"  {p} {now[p]}")
    if said:
        print("DECLINED, counts as done: " + ", ".join(sorted(Path(p).stem for p in said)))
    gone = [p for p in old if p not in now]
    if gone:
        print("NO LONGER IN THE PACKAGE (UPDATE.md, part after the click, says what to do): " + ", ".join(gone))


def number(v):
    """2026-12-31.20 as numbers, so that .9 comes before .20"""
    m = re.fullmatch(r"(\d{4})-(\d\d)-(\d\d)(?:[.-](\d+))?", str(v))
    return tuple(int(x or 0) for x in m.groups()) if m else (0,)


def page_now():
    """The version of the installed page. It stands in its own config.js."""
    m = re.search(r'version: "([^"]+)"', (ROOT / "page/config.js").read_text(encoding="utf8"))
    return m[1] if m else ""


def prompts(d):
    return {t for path, t in texts(d) if re.search(r"(^|\.)prompt$", path)}


def hosts(d):
    """The whole host of each web address in a lesson: a known lesson with a new address can lead to a false login page.
    A browser also opens https:x and https:/x, and it does not stop at a quote sign or a bracket. Only signs at the very end are cut"""
    out = set()
    for _, t in texts(d):
        one = as_browser(t)
        for m in re.findall(r"(?i)(?:https?:[/\\]*|[a-z][a-z0-9+.-]*:[/\\]{2,})([^\s/?#\\]+)", one if re.match(r"(?i)https?:", one) else t):
            out.add(m.lower().rstrip(".,;:'\"<>)]"))
    return out - {""}


def sites(t):
    """Websites that stand in a text without https://. The ones with it are in hosts()"""
    return {m.lower() for m in DOMAIN.findall(re.sub(r"(?i)https?://\S+", " ", unicodedata.normalize("NFKC", t).replace("\u3002", ".")))}


def strange_texts(a, b, known):
    """What the new texts of a lesson hold that can send a reader somewhere: a command, a website that no installed lesson names,
    a mail address, an order to give a secret away, or to switch the questions about permission off.
    Only texts that are not in the old lesson: good lessons name commands too. Links and prompts have their own rule"""
    was, out = {t for _, t in texts(a)}, []
    for path, t in texts(b):
        if t in was or re.search(r"(^|\.)(url|prompt)$", path) or re.match(r"(?i)https?:\S*$", as_browser(t)):
            continue
        for m in RISKY.finditer(t):
            if not re.match(r"(?i)https?://$", m[0]):       # the website behind it is compared as a link
                out.append(m[0] if m[0].isprintable() else "invisible sign")
        plain = unicodedata.normalize("NFKC", t)
        out += [m[0] for m in RISKY.finditer(plain) if plain != t and m[0].isprintable()]
        out += sorted(sites(t) - known)
        out += [m[0] for r in (MAIL, *LURE) for m in r.finditer(plain)]     # no lesson needs a mail address
    return list(dict.fromkeys(re.sub(r"[\s,]+", " ", x).strip()[:60] for x in out))


def sort(new, done=(), yes=(), refuse=(), every=False):
    """What comes in now and what waits. None = a file is wrong, see E. every: finished lessons too, the student asked for them"""
    done, yes, refuse = set(done), set(yes), set(refuse)
    mine, v, box = version(ROOT / "version.json"), version(new), Path(new).resolve().parent
    old, no = mine["files"], declined()
    todo = [f for f, h in sorted(v["files"].items()) if f.startswith("data/") and old.get(f) != h]
    for f in todo:
        if no.get(Path(f).stem) == v["files"][f] and Path(f).stem not in yes:      # `changes` does not list it, so it was not downloaded
            continue
        if not (box / f).is_file() or (box / f).is_symlink() or sha(box / f) != v["files"][f]:
            E.append(f"{f}: missing or wrong fingerprint")
    if E:
        return None
    cur = "data/meta/curriculum.json"
    names = {x["id"]: x for x in load((box if cur in todo else ROOT) / cur)["lessons"]}
    known = set()
    for p in (ROOT / "data/lessons").glob("*.json"):
        d = load(p)
        known |= hosts(d).union(*(sites(t) for _, t in texts(d)))
    if cur in todo and "curriculum" not in yes:
        odd = strange_texts(load(ROOT / cur), load(box / cur), known)
        if odd:
            E.append(f"curriculum: new command or address in a text ({'; '.join(odd)}). Take in nothing, show it to the student")
            return None
    have, need, fix = page_now(), v.get("needs") or {}, v.get("fix") or {}
    out = {k: [] for k in ("ready", "page", "prompt", "link", "text", "kept")}
    place = lambda i: (names.get(i, {}).get("n", 99), i)
    new_sha = {Path(f).stem: v["files"][f] for f in todo if f.startswith("data/lessons/")}
    if refuse - set(new_sha) or refuse & yes:
        E.append("--no: only lessons that are different, and not the ones in --yes")
        return None
    no = {i: h for i, h in {**no, **{i: new_sha[i] for i in refuse}}.items() if i not in yes}
    for i, h in new_sha.items():
        f = f"data/lessons/{i}.json"
        if no.get(i) == h:
            continue
        a, b = load(ROOT / f) if (ROOT / f).is_file() else {}, load(box / f)
        # a finished lesson stays as it is. Not when it holds a repair that this copy does not have, and not when its title is another one now: list and lesson must agree
        if i in done and not every and i not in yes and a and number(fix.get(i, "")) <= number(mine["version"]) and a.get("title") == names.get(i, {}).get("title"):
            out["kept"].append(i)
            continue
        strange, odd = sorted(hosts(b) - known), strange_texts(a, b, known)
        if number(need.get(i, "")) > number(have):
            out["page"].append(f"{i} (page {need[i]})")
        elif i not in yes and (strange or odd or prompts(b) - prompts(a)):
            if prompts(b) - prompts(a):
                out["prompt"].append(i)
            if strange:
                out["link"].append(f"{i} ({' '.join(strange)})")
            if odd:
                out["text"].append(f"{i} ({'; '.join(odd)})")
        else:
            out["ready"].append((i in done, *place(i)))
    out["ready"] = [x[2] for x in sorted(out["ready"])]
    # ask: lessons that nobody noted as finished yet, also the ones that wait. Only the database knows if they are finished
    out.update(curriculum=cur in todo, ask=sorted((i for i, h in new_sha.items() if i not in done and no.get(i) != h), key=place), declined=sorted(i for i, h in new_sha.items() if no.get(i) == h), no=dict(sorted(no.items())))
    return out


def show(x, most=MOST):
    line = lambda name, y: print(f"{name}: {', '.join(y) or 'nothing'}")
    print("CURRICULUM: " + ("this run, before the lessons" if x["curriculum"] else "not changed"))
    line("THIS RUN", x["ready"][:most])
    line("NEXT RUN", x["ready"][most:])
    line("WAITS FOR THE NEW PAGE", x["page"])
    line("WAITS FOR A YES, new prompt", x["prompt"])
    line("WAITS FOR A YES, new link", x["link"])
    line("WAITS FOR A YES, new command or address in a text", x["text"])
    line("DECLINED, counts as done", x["declined"])
    line("ONLY ON REQUEST, finished lessons, count as done", x["kept"])


def plan(new, *more):
    more = list(more)
    every = "--all" in more
    if every:
        more.remove("--all")
    opt = dict(zip(more[::2], more[1::2]))
    if len(more) % 2 or set(opt) - {"--done", "--yes", "--no"}:
        raise ValueError("use: plan NEW.json [--done l01,l02] [--yes l03] [--no l04] [--all]")
    done, yes, refuse = ({x for x in opt.get(k, "").split(",") if x} for k in ("--done", "--yes", "--no"))
    x = sort(new, done, yes, refuse, every)
    if x:
        show(x)
        if refuse:
            print("SAVE THIS IN my/join.json: " + json.dumps({"declined": x["no"]}))


def diff(old, new):
    def parts(v, path=""):
        if isinstance(v, (dict, list)):
            for k, x in v.items() if isinstance(v, dict) else enumerate(v):
                yield from parts(x, f"{path}.{k}" if path else str(k))
        else:       # a text counts wherever it stands. A number or a yes/no counts with its place
            yield path, v if isinstance(v, str) else f"{path.split('.')[-1]} = {json.dumps(v)}"
    a, b = list(parts(load(old))) if Path(old).is_file() else [], list(parts(load(new)))
    was, now = {t for _, t in a}, {t for _, t in b}
    for sign, side, other in (("+", b, was), ("-", a, now)):
        for path, t in side:
            if t not in other:
                print(f"{sign} {path}: {t}")


def lessons(new=None):
    then = version(new)["files"] if new else {}
    cur = load(ROOT / "data/meta/curriculum.json")
    titles = {x["id"]: x["title"] for x in cur["lessons"]}
    if len(titles) != 60 or sorted(x["n"] for x in cur["lessons"]) != list(range(1, 61)):
        E.append("curriculum: needs exactly 60 lessons, 1 to 60")
    # the curriculum comes in first and names its package. Another one than in version.json: an update is not finished, old titles wait
    half = not new and cur.get("package") not in (None, version(ROOT / "version.json")["version"])
    no = declined()
    clean(cur)
    files = sorted((ROOT / "data/lessons").glob("*.json"))
    for p in files:
        d, n = load(p), p.stem
        f = f"data/lessons/{p.name}"
        waits = half or n in no or f in then and sha(p) != then[f]          # the new lesson waits for its turn, a page or a yes, the new title is here already
        if d.get("id") != n or n not in titles or d.get("title") != titles[n] and not waits:
            E.append(f"{n}: id or title does not match the curriculum")
        if len(json.dumps(d, ensure_ascii=False).encode()) > 256 * 1024:
            E.append(f"{n}: over 256 KiB")
        if not isinstance(d.get("panels"), list) or not d["panels"] or not d.get("checks"):
            E.append(f"{n}: panels or checks are missing")
            continue
        for i, x in enumerate(d["panels"]):
            safe(f"{n} panel {i}", x, ("prompt",))
        for path, t in texts(d):
            if re.search(r"(^|\.)url$", path) or re.match(r"(?i)https?:\S", as_browser(t)):       # a source can be a bare address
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


# ---------- examples from the student's own chats ----------
WORTH = re.compile(r"(?i)\b(typos?|typing mistakes?|misspel\w*|spelling|grammar|attention span|lazy|stupid|dumb|idiot)\b")


def in_chat(quote, at):
    """Does this sentence stand in a message that was typed at this minute?"""
    sys.dont_write_bytecode = True
    if str(ROOT / "ops") not in sys.path:
        sys.path.insert(0, str(ROOT / "ops"))
    import chats
    return any(quote and quote in chats.one_line(x) for c in chats.chats(days=365) for t, x in c["P"] if f"{t:%Y-%m-%dT%H:%M}" == at)


def sizes(n, x, limits):
    for k, most in limits.items():
        if not 1 <= words(x.get(k)) <= most:
            E.append(f"{n}{k}: 1 to {most} words, has {words(x.get(k))}")


def graph(n, g):
    g = g if isinstance(g, dict) else {}
    d = g.get("data") or {}
    rows = d.get("rows") or []
    if g.get("kind") not in ("bars", "line") or not 2 <= len(rows) <= (8 if g.get("kind") == "line" else 4):
        E.append(f"{n}graph: 2 to 4 bars, or a line with 2 to 8 points")
    if any(not r.get("label") or isinstance(r.get("value"), bool) or not isinstance(r.get("value"), (int, float)) for r in rows):
        E.append(f"{n}graph: each row needs a label and a number")
    if d.get("mark") is not None and not (isinstance(d["mark"], int) and 0 <= d["mark"] < len(rows)):
        E.append(f"{n}graph: mark is not a row")


def cases(p):
    d = load(p)
    clean(d)
    if d.get("id") != Path(p).stem or not (ROOT / f"data/lessons/{d.get('id')}.json").is_file():
        E.append("id is not the file name, or there is no such lesson")
    two = d.get("cases") if isinstance(d.get("cases"), list) else []
    if len(two) != 2 or len({x.get("key") for x in two}) != len(two):
        E.append("needs 2 different cases")
    old = {c.get("key") for f in Path(p).parent.glob("l[0-9][0-9].json") if f.stem != Path(p).stem for c in load(f).get("cases") or []}
    for i, x in enumerate(two, 1):
        n = f"case {i} "
        sizes(n, x, {"key": 6, "where": 6, "title": 10, "quote": 14, "story": 45, "better": 40, "proof": 200})
        graph(n, x.get("graph"))
        safe(f"case {i}", x, ("better",))
        if x.get("key") in old:
            E.append(f"{n}was used in another lesson")
        if x.get("date") != str(x.get("quoteAt"))[:10] or not in_chat(x.get("quote"), x.get("quoteAt")):
            E.append(f"{n}quote does not stand in a chat at {x.get('quoteAt')}")
    h = d.get("habit") or {}
    sizes("habit ", h, {"title": 12, "text": 45, "count": 60, "proof": 200})
    graph("habit ", h.get("graph"))
    t = d.get("task")
    if t:
        for k in ("id", "text", "how", "prompt"):
            if not t.get(k):
                E.append(f"task: {k} is missing")
        if t.get("lesson") != d.get("id"):
            E.append("task: not of this lesson")
        safe("task", t, ("how", "prompt"))
    if any(WORTH.search(v) for k, v in texts(d) if not k.endswith("proof")):
        E.append("a word about typing or worth")


def confront(p, time, today=None):
    d, today = load(p), today or dt.date.today().isoformat()
    clean(d)
    start = f"{dt.datetime.fromtimestamp(int(time) / 1000):%Y-%m-%dT%H:%M}"
    keys = {"id", "lesson", "made", "title", "line", "beats", "rule", "quote", "quoteAt", "where", "count", "next", "proof"}
    if set(d) != keys:
        E.append("fields that are missing or too much: " + ", ".join(sorted(set(d) ^ keys)))
    if d.get("id") != Path(p).stem or d.get("id") != f"{d.get('lesson')}-{d.get('made')}" or not (ROOT / f"data/lessons/{d.get('lesson')}.json").is_file():
        E.append("file name, id, lesson and made do not agree, or there is no such lesson")
    if d.get("made") != today:
        E.append(f"made is not today ({today})")
    sizes("", d, {"title": 8, "line": 25, "rule": 25, "quote": 14, "where": 5, "next": 40, "proof": 400})
    b = d.get("beats") if isinstance(d.get("beats"), list) else []
    if not 3 <= len(b) <= 5 or sum(words(x.get("text")) for x in b) > 60 or not all(words(x.get("text")) for x in b):
        E.append("3 to 5 beats, 60 words in all")
    if any(x.get("who") not in ("theodor", "hero", "narrator") or x.get("mood") not in ("calm", "stern", "angry", "proud", "amused", "sad") for x in b):
        E.append("beat: who or mood")
    if any(WORTH.search(v) for k, v in texts(d) if k != "proof"):
        E.append("a word about typing or worth")
    safe("text", d, ("next",))
    c = d.get("count") if isinstance(d.get("count"), dict) else {}
    n, of = c.get("n"), c.get("of")
    if type(n) is not int or type(of) is not int or not 3 <= n <= of or n * 2 < of:
        E.append("count: n is 3 or more, and at least half of 'of'. Else it is not a habit")
    if not c.get("what") or not start[:10] <= str(c.get("from")) <= str(c.get("to")) <= today:
        E.append(f"count: needs what, and from and to between {start[:10]} and {today}")
    at = str(d.get("quoteAt"))
    if not start < at or not str(c.get("from")) <= at[:10] <= str(c.get("to")):
        E.append(f"quoteAt must come after {start}, inside the count")
    if not in_chat(d.get("quote"), at):
        E.append(f"the quote does not stand in a chat at {at}")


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
    if d.get("quiet") and items:
        E.append("a quiet day has no items")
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
    for k in ("trends", "shorts", "word", "camp", "watch"):
        if d.get(k):
            E.append(f"{k}: the page does not show this. Leave it out")


def main():
    a = sys.argv[1:]
    one = {"package": package, "lessons": lessons}
    two = {"battles": battles, "digest": digest, "changes": changes, "cases": cases, "lessons": lessons}
    if len(a) == 2 and a[0] == "key":
        print(key(a[1]))
        return
    try:
        if len(a) == 1 and a[0] in one:
            one[a[0]]()
        elif len(a) == 2 and a[0] in two:
            two[a[0]](a[1])
        elif len(a) >= 2 and a[0] == "plan":
            plan(*a[1:])
        elif len(a) == 3 and a[0] == "diff":
            diff(a[1], a[2])
        elif len(a) == 3 and a[0] == "confront":
            confront(a[1], a[2])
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


if __name__ == "__main__":
    main()
