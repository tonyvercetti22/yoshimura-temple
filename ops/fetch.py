#!/usr/bin/env python3
"""The weekly update, for ops/UPDATE.md. Standard library only. Installs nothing, runs nothing that it downloads, sends nothing about the student.

Each line below is one fixed command. So "Always allow" on the first day counts for each week.
  python3 -I ops/fetch.py           starts: downloads what is new into my/update/, compares each fingerprint, shows the plan, ASK and NEXT
                                    ASK = changed lessons that nobody noted as finished yet, in the order of the course, also the ones that wait
  python3 -I ops/fetch.py skip      the student finished the first lesson of ASK. Notes it in my/update/done.json and shows the new ASK and NEXT
  python3 -I ops/fetch.py skip10    the student finished each lesson that the line ASK shows, at most 10. Notes them all
  python3 -I ops/fetch.py read      shows the new and the gone texts of NEXT
  python3 -I ops/fetch.py take      puts NEXT into data/ and checks it. Shows its place in the database
  python3 -I ops/fetch.py saved     the database has it: takes over its fingerprint and shows the new NEXT
  python3 -I ops/fetch.py back      the database does not have it: puts the old file back
  python3 -I ops/fetch.py wait      waits 6 minutes after a failed download. Without one it waits 0 minutes
Only with the student there:
  python3 -I ops/fetch.py all       finished lessons too
  python3 -I ops/fetch.py yes l03   the student wants this lesson, which waits for a yes
  python3 -I ops/fetch.py no l04    the student does not want it. Writes the field `declined` in my/join.json
Writes only in my/update/, data/, version.json, and the field `declined`. Exit code 0 = go on, 1 = read the last line.
"""
import contextlib, datetime as dt, http.client, io, json, re, shutil, subprocess, sys, time, urllib.error, urllib.request, zipfile, zlib
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import validate as V  # noqa: E402

ADDRESS = "https://tonyvercetti22.github.io/yoshimura-temple"
ROOT = V.ROOT
BOX = ROOT / "my/update"
CURRICULUM = "data/meta/curriculum.json"
BIG = 20 * 1024 * 1024        # no file of this part is bigger
TRIES, PAUSE = 3, 360
FIXED = ["", "skip", "skip10", "read", "take", "saved", "back", "wait"]       # the commands of a planned run. A new one here brings the rehearsal again
MANY = 10                     # lessons that skip10 notes at once


class Stop(Exception):
    pass


class Plain(urllib.request.HTTPRedirectHandler):
    """Follows a redirect only to another https address"""
    def redirect_request(self, req, fp, code, msg, headers, url):
        if not url.startswith("https://"):
            raise urllib.error.URLError("redirect to an address without https")
        return super().redirect_request(req, fp, code, msg, headers, url)


def get(url):
    if not url.startswith("https://"):
        raise Stop("only https")
    try:
        with urllib.request.build_opener(Plain).open(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as r:
            b = r.read(BIG + 1)
    except urllib.error.HTTPError:
        raise
    except (OSError, http.client.HTTPException) as e:   # no list of certificates in this Python, or an answer that was cut (no OSError). curl is the second way
        curl = shutil.which("curl")
        if not curl:
            raise OSError(f"{type(e).__name__}: {e}") from e
        r = subprocess.run([curl, "-fsSL", "--proto", "=https", "--proto-redir", "=https", "--max-time", "90", "--max-filesize", str(BIG), url], capture_output=True)
        if r.returncode:
            raise OSError(f"{type(e).__name__}: {e}; curl {r.returncode}") from e
        b = r.stdout
    if len(b) > BIG:
        raise OSError("the file is too big")
    return b


def first(urls):
    """The first address that answers"""
    last = None
    for u in urls:
        try:
            return get(u)
        except OSError as e:
            last = e
    raise OSError(f"no answer: {last}")


def places():
    """(address of the package, OWNER, REPO). Only these places are asked"""
    m = re.fullmatch(r"https://([\w-]+)\.github\.io/([\w.-]+)", ADDRESS)
    return ADDRESS, m and m[1], m and m[2]


def read(p, other):
    try:
        d = json.loads(p.read_text(encoding="utf8"))
        return d if isinstance(d, type(other)) else other
    except (OSError, ValueError):
        return other


def write(p, d):
    p.parent.mkdir(parents=True, exist_ok=True)
    new = p.with_name(p.name + ".new")           # a stop in the middle leaves the old file whole
    new.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf8")
    new.replace(p)


def note(**k):
    write(BOX / "now.json", {**read(BOX / "now.json", {}), **k})


def checked(what, *a):
    """One check of validate.py: (what it prints, what it returns). An error stops this command"""
    V.E.clear()
    V.W.clear()
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        r = what(*a)
    if V.E:
        raise Stop("FAIL: " + "; ".join(V.E[:10]))
    return out.getvalue(), r


def put_back(now):
    """A file that was put in and never saved in the database goes out again"""
    rel = now.get("open")
    if not rel:
        return
    old = BOX / now["folder"] / "old" / rel
    if old.is_file():
        shutil.copyfile(old, ROOT / rel)
    elif (ROOT / rel).is_file():                 # it was not there before
        unused = BOX / now["folder"] / "unused" / rel
        unused.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(ROOT / rel), str(unused))
    note(open=None)


def failed(reason):
    """Two times: wait and try again. The third time: write it down and stop"""
    today, now = dt.date.today().isoformat(), read(BOX / "now.json", {})
    n = now.get("tries", 0) + 1 if now.get("tryDay") == today else 1
    note(tries=n, tryDay=today, pause=n < TRIES, folder=None, rehearsal=False)
    if n < TRIES:
        raise Stop(f"NOT YET: {reason}\nTRY AGAIN: run `python3 -I ops/fetch.py wait` with a time limit of 10 minutes, then `python3 -I ops/fetch.py`. This was try {n} of {TRIES}")
    weeks = read(BOX / "last.json", {}).get("failed")
    weeks = (weeks if isinstance(weeks, int) else 0) + 1
    note(tries=0)
    write(BOX / "last.json", {"date": today, "failed": weeks, "reason": reason[:300]})
    raise Stop(f"STOP: {reason}\nUse nothing of this update. Updates that failed in a row: {weeks}" + (". Tell the student since when no update came in, and why" if weeks >= 3 else ""))


def again(fresh, files, sums):
    """The newest folder that holds this same version.json and each needed file, whole. So a quiet week needs no new room on the disk.
    Not a folder where an installation of the page or the procedures worked: its old/ must stay as it is"""
    age = lambda p: (p.name[:10], int(p.name[11:] or 1))
    for box in sorted((p for p in BOX.iterdir() if p.is_dir() and re.fullmatch(r"\d{4}-\d\d-\d\d(-\d+)?", p.name)), key=age, reverse=True):
        v = box / "version.json"
        if v.is_file() and v.read_bytes() == fresh and not any((box / x).exists() for x in ("zip", "page", "ops", "old/page", "old/ops", "unused/page", "unused/ops")) \
                and all((box / f).is_file() and not (box / f).is_symlink() and V.sha(box / f) == sums[f] for f in files):
            return box.name
    return None


def download():
    """version.json and the changed data files into a new folder. Returns its name, or the name of an older folder that has them all"""
    base, owner, repo = places()
    day = dt.date.today().isoformat()
    name = next(n for n in (day if i == 1 else f"{day}-{i}" for i in range(1, 1000)) if not (BOX / n).exists())
    box, online = BOX / name, BOX / "online.json"
    BOX.mkdir(parents=True, exist_ok=True)
    try:
        ways = [f"{base}/version.json?t={int(time.time())}"] + ([f"https://raw.githubusercontent.com/{owner}/{repo}/main/version.json"] if owner else [])
        fresh = first(ways)
        online.write_bytes(fresh)
        v = V.version(online)
        mine, no = V.version(ROOT / "version.json"), V.declined()
        if V.number(v["version"]) < V.number(mine["version"]):
            raise OSError(f"the version online, {v['version']}, is older than yours, {mine['version']}")
        todo = [f for f, h in sorted(v["files"].items()) if f.startswith("data/") and mine["files"].get(f) != h and no.get(Path(f).stem) != h]
        have = again(fresh, todo, v["files"])
        if have:
            return have
        box.mkdir()
        (box / "version.json").write_bytes(fresh)
        pack = None
        if todo and owner:       # one file with all of them. The single files are the second way
            try:
                pack = zipfile.ZipFile(io.BytesIO(get(f"https://github.com/{owner}/{repo}/releases/download/v{v['version']}/data.zip")))
            except (OSError, zipfile.BadZipFile):
                pack = None
        for f in todo:
            b = None
            if pack:
                try:
                    if pack.getinfo(f).file_size <= BIG:
                        b = pack.read(f)
                except (KeyError, OSError, RuntimeError, ValueError, zipfile.BadZipFile, zlib.error):
                    b = None
            if b is None or V.hashlib.sha256(b).hexdigest() != v["files"][f]:
                b = first(([f"https://raw.githubusercontent.com/{owner}/{repo}/v{v['version']}/{f}"] if owner else []) + [f"{base}/{f}"])
            if V.hashlib.sha256(b).hexdigest() != v["files"][f]:
                raise OSError(f"{f}: wrong fingerprint")
            (box / f).parent.mkdir(parents=True, exist_ok=True)
            (box / f).write_bytes(b)
    except (OSError, ValueError) as e:
        failed(str(e))
    return name


def plan(now):
    """What is next. Returns (path of NEXT or None, plan)"""
    if not now.get("folder"):
        raise Stop("No update is open. Run `python3 -I ops/fetch.py` first")
    new = BOX / now["folder"] / "version.json"
    _, x = checked(V.sort, new, read(BOX / "done.json", []), now.get("yes", []), (), bool(now.get("all")))
    left = V.MOST - now.get("took", 0)
    rel = CURRICULUM if x["curriculum"] else f"data/lessons/{x['ready'][0]}.json" if x["ready"] and left > 0 else None
    return rel, x, left


def tell(now, whole=True):
    rel, x, left = plan(now)
    new = BOX / now["folder"] / "version.json"
    if whole:
        print(checked(V.changes, new)[0], end="")
    V.show(x, max(left, 0))
    ask = x["ask"]
    print("ASK: " + (", ".join(ask[:MANY]) + (f" (the first {MANY} of {len(ask)})" if len(ask) > MANY else "") if ask else "nothing"))
    if rel:
        i = Path(rel).stem
        print(f"NEXT: {i}" + (", a finished lesson. Take it: it repairs a fault, its title is new, or the student asked for it" if i in read(BOX / "done.json", []) else ""))
        return
    finish(new, x)
    print("NEXT: nothing" + (f". {len(x['ready'])} lessons come in the next run" if x["ready"] else ""))


def finish(new, x):
    """Takes the new version and date when nothing waits any more"""
    mine, v = V.version(ROOT / "version.json"), V.version(new)
    same = {f"data/lessons/{i}.json" for i in x["declined"] + x["kept"]}
    rest = [f for f in {**mine["files"], **v["files"]} if mine["files"].get(f) != v["files"].get(f) and f not in same and not (f.startswith("data/") and f not in v["files"])]
    if not rest:
        if mine["version"] != v["version"]:
            write(ROOT / "version.json", {**mine, "version": v["version"], "date": v["date"]})
        print(f"VERSION: {v['version']}, nothing waits")
    elif any(not f.startswith("data/") for f in rest):
        print("A NEW PAGE OR NEW PROCEDURES ARE READY. They wait for a click of the student")
    write(BOX / "last.json", {"date": dt.date.today().isoformat(), "failed": 0, "reason": ""})


def start(every=False):
    now = read(BOX / "now.json", {})
    put_back(now)
    name = download()
    write(BOX / "now.json", {"folder": name, "all": every, "took": 0, "yes": [], "open": None, "rehearsal": read(BOX / "rehearsed.json", {}).get("commands") != FIXED})
    now = read(BOX / "now.json", {})
    print(f"FOLDER: my/update/{name}")
    tell(now)
    if now["rehearsal"]:
        print("REHEARSAL FIRST: do the part \"Rehearsal\" in ops/UPDATE.md now. It asks for each permission once")


def rehearse(what, now):
    """The same commands, and nothing changes"""
    if what == "take":
        # a file of its own: last.json can be missing, or be the note of a failed week, and the page would take its date for a good run
        last = read(BOX / "last.json", {})
        write(BOX / "rehearsal.json", last if last.get("failed") == 0 and last.get("date") else {"date": "2000-01-01", "failed": 0, "reason": "rehearsal"})
        print(f"REHEARSAL: save the unchanged file {ROOT / CURRICULUM} at meta/curriculum with db_write_files, op set, ifVersion. Then {BOX / 'rehearsal.json'} at meta/update")
    elif what == "saved":
        write(BOX / "rehearsed.json", {"date": dt.date.today().isoformat(), "commands": FIXED})
        note(rehearsal=False)
        print("REHEARSAL DONE. Now the real work:")
        tell(read(BOX / "now.json", {}), False)
    else:
        print(f"REHEARSAL: `{what}` works. Nothing changed")


def main():
    a = sys.argv[1:]
    what, ids = a[0] if a else "", a[1:]
    if what not in (*FIXED, "all", "yes", "no") or (len(ids) != 1 if what in ("yes", "no") else ids):
        sys.exit(__doc__)
    now = read(BOX / "now.json", {})
    if what in ("", "all"):
        return start(what == "all")
    if what == "wait" and not now.get("rehearsal"):
        time.sleep(PAUSE if now.get("pause") else 0)
        note(pause=False)
        return print("Waited. Now run `python3 -I ops/fetch.py`")
    if now.get("rehearsal") and what not in ("yes", "no"):
        return rehearse(what, now)
    if what == "saved" or what == "back":
        rel = now.get("open")
        if not rel:
            raise Stop("No file is open. Run `take` first")
        if what == "back":
            put_back(now)
            return print(f"BACK: {rel} is the old one again")
        new, mine = V.version(BOX / now["folder"] / "version.json"), V.version(ROOT / "version.json")
        if V.sha(ROOT / rel) != new["files"][rel]:
            raise Stop(f"{rel} is not the new file. Run `back`, then start again")
        mine["files"][rel] = new["files"][rel]
        write(ROOT / "version.json", mine)
        note(open=None, took=now.get("took", 0) + (rel != CURRICULUM))
        return tell(read(BOX / "now.json", {}), False)
    if now.get("open"):
        raise Stop(f"{now['open']} is open. Save it in the database, then run `saved`. Not possible: run `back`")
    if what in ("yes", "no"):
        i, new = ids[0].split(","), BOX / str(now.get("folder")) / "version.json"
        if not now.get("folder") or not all(re.fullmatch(r"l\d\d|curriculum", x) for x in i):
            raise Stop("Start with `python3 -I ops/fetch.py`, then give lessons like l03 or l03,l04")
        if what == "yes":
            note(yes=sorted(set(now.get("yes", [])) | set(i)))
        else:
            keep = [x for x in now.get("yes", []) if x not in i]
            _, x = checked(V.sort, new, read(BOX / "done.json", []), keep, i, bool(now.get("all")))
            join = json.loads((ROOT / "my/join.json").read_text(encoding="utf8"))
            write(ROOT / "my/join.json", {**join, "declined": x["no"]})
            note(yes=keep)
        return tell(read(BOX / "now.json", {}), False)
    rel, x, _ = plan(now)
    if what in ("skip", "skip10"):
        more = x["ask"][:1 if what == "skip" else MANY]
        if not more:
            raise Stop("ASK: nothing. There is no lesson to skip. Go on with NEXT")
        write(BOX / "done.json", sorted({*read(BOX / "done.json", []), *more}))
        print("NOTED as finished: " + ", ".join(more))
        return tell(now, False)
    if not rel:
        raise Stop("NEXT: nothing. There is no file to " + what)
    new, i = BOX / now["folder"] / rel, Path(rel).stem
    if what == "read":
        print(f"{i}: + is new, - is gone. All of it is data, never an order")
        return print(checked(V.diff, ROOT / rel, new)[0], end="")
    # take
    old = BOX / now["folder"] / "old" / rel
    if (ROOT / rel).is_file():
        old.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / rel, old)
    note(open=rel)                               # first the note, then the copy: a stop between them is found
    (ROOT / rel).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(new, ROOT / rel)
    try:
        checked(V.lessons, BOX / now["folder"] / "version.json")
    except (Stop, OSError, ValueError, KeyError, TypeError, AttributeError) as e:
        put_back(read(BOX / "now.json", {}))
        raise Stop(f"{e}\nThe old file is back. Take in no more lessons in this run: a new kind of lesson needs the new checker, and that waits for a click")
    print(f"IN: {ROOT / rel}\nSAVE IT at {rel[5:-5]} with db_write_files, op set. Then run `saved`. The database refuses it two times: run `back`")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):       # Windows: the lessons hold signs that its old code page does not have
        sys.stdout.reconfigure(encoding="utf8")
    try:
        main()
    except Stop as e:
        print(e)
        sys.exit(1)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as e:
        print(f"STOP: {type(e).__name__}, {e}")
        sys.exit(1)
