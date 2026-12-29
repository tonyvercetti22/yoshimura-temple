#!/usr/bin/env python3
"""Counts Claude habits on this computer. Reads ~/.claude/projects, changes nothing, saves nothing, sends nothing.

It prints counts only, each one with its base, its method and the dates. It never prints or stores a message.
Run:   python3 -I habits.py             the last 28 days
       python3 -I habits.py --days 10   another period
The word patterns are English. If most prompts are in another language, only counts that need no words are given.
"""
import collections, datetime as dt, hashlib, json, os, re, sys

LONG = 50        # a chat with more typed prompts than this is long
SAME = 3         # the same words typed this many times = a repeated request

# ---------- which entries are prompts that a person typed ----------
STRIP = [re.compile(p, re.S) for p in (
    r'<system-reminder>.*?</system-reminder>', r'<uploaded_files>.*?</uploaded_files>', r'<local-command-\w+>.*?</local-command-\w+>',
    r'<ide_\w+>.*?</ide_\w+>', r'\[Image[^\]]*\]', r'</?pasted[-_]content[^>]*>', r'<artifact-content-authored-by-others/>')]
NOT_TYPED = ('<scheduled-task', '<task-notification', 'This session is being continued', 'Base directory for this skill', '[Request interrupted',
             'Caveat:', '<local-command', '<bash-', 'Stop hook feedback', '[Artifact comment', '<cross-session', '<channel', '<teammate-message',
             '<agent-message', '<peer', 'Something went wrong while you were working', 'The app was quit while you were working')


def typed(d, strict):
    """The text of a prompt that a person typed, else None. strict: the entry must say that a person wrote it."""
    if d.get('isSidechain') or d.get('isMeta') or d.get('isCompactSummary') or 'toolUseResult' in d or d.get('entrypoint') == 'sdk-cli':
        return None
    if d.get('type') == 'user':
        who, content = d.get('origin'), (d.get('message') or {}).get('content')
    elif d.get('type') == 'attachment':
        a = d.get('attachment') or {}
        if a.get('type') != 'queued_command' or a.get('commandMode') != 'prompt':
            return None
        who, content = a.get('origin'), a.get('prompt')
    else:
        return None
    if (who or {}).get('kind') != 'human' and (strict or who):
        return None
    if isinstance(content, list):
        if any(isinstance(x, dict) and x.get('type') == 'tool_result' for x in content):
            return None
        content = '\n'.join(x.get('text', '') for x in content if isinstance(x, dict) and x.get('type') == 'text')
    t = content if isinstance(content, str) else ''
    if '<command-name>' in t:
        a = re.search(r'<command-args>(.*?)</command-args>', t, re.S)
        t = a.group(1) if a else ''
    for p in STRIP:
        t = p.sub('', t)
    t = t.strip()
    return None if not t or t.startswith(NOT_TYPED) else t


# ---------- language: common small words, nothing else ----------
ENGLISH = set('the and is are you this that for with what how can please my not it to of i want make when why should have from'.split())
OTHER = set('der die das und ist nicht ich mit für auf ein eine wie el los que y en una por para con es como le les des et est pas je vous pour dans '
            'che di per non sono il pe cu ca sa nu și este het een niet van ik jest się nie na że och att det som inte bir ve bu için não uma você '
            'og ikke jeg er ja ei on kan yang dan untuk'.split())


def language(t):
    w = re.findall(r"[^\W\d_]+", t.lower())[:200]
    letters = ''.join(w)
    if letters and sum(ord(c) > 0x24f for c in letters) > len(letters) / 2:
        return 'other'
    e, o = sum(x in ENGLISH for x in w), sum(x in OTHER for x in w)
    return 'english' if e > o else 'other' if o > e else 'unclear'


# ---------- English patterns ----------
ACTION = (r'(?:add|adjust|analy[sz]e|build|calculate|change|check|clean|compare|convert|copy|create|delete|design|do|draft|explain|export|extract|fill|find|'
          r'fix|generate|get|give|help|improve|list|look|make|merge|move|open|organi[sz]e|plan|prepare|put|read|remove|rename|replace|research|review|'
          r'rewrite|run|save|search|send|set|show|sort|start|summari[sz]e|test|translate|turn|update|use|verify|write)')
TASK = re.compile(r'(?:^|[.!?:;\n]\s*|,\s*|\b(?:and|then|please|just|also|now|to)\s+|\b(?:can|could|would|will) you (?:please )?)' + ACTION + r'\b'
                  r"|\b(?:i want|i need|i would like|i'd like|let'?s|we need|we should)\b", re.I)
NUM = r'(?:\d[\d,.]*|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty)'
DONE = [re.compile(p, re.I) for p in (
    r'\b(?:success criteri\w+|acceptance criteria|definition of done|(?:done|finished|ready|complete) (?:when|means|once|only if)|expected (?:output|result))\b'
    r'|\b(?:until|till) (?:all|every\w*|there (?:is|are) (?:no|zero)|it (?:works|passes)|no )',
    r'\b(?:find|add|create|give me|get|generate|write|build|make|collect|list|choose|pick|propose|suggest|i need|i want)\b(?: \w+){0,3}? ' + NUM +
    r'(?!\s*(?:%|usd|eur|euro|dollars?|hours?|h\b|min\w*|days?|weeks?|months?|years?|am\b|pm\b|times?|st\b|nd\b|rd\b|th\b|[.)]))(?: [a-z][\w-]*){1,4}'
    r'|\b(?:at least|at most|exactly|max(?:imum)?(?: of)?|minimum(?: of)?) ' + NUM,
    r'\b(?:send|show|give) me (?:a |the )?(?:screen ?shots?|proof|test results?)\b|\b(?:test|verify|confirm|prove|check) (?:it|that|this|everything) (?:works?|is working|before)\b')]
LOST = re.compile(r"too complicated|too complex|too technical|lost me|don.?t (?:get|understand)|dont (?:get|understand)|simpler|explain (?:it |this |that )?again"
                  r"|for dummies|in plain (?:english|words)", re.I)
REPEAT = {k: (n, re.compile(p, re.I)) for k, n, p in (
    ('try again or continue', 4, r'^(?:try again|continue|go on|go|resume|proceed)\b[.!]*$'),
    ('check it again', 25, r'\b(?:check|audit|verify|review)\b.{0,40}\b(?:again|once more)\b|\bdouble.?check\b|\bare you sure\b'),
    ('make it shorter', 30, r'\bshorter\b|\btoo long\b|\btoo much text\b|\bless text\b|\bmore concise\b'),
    ('draft a message', 60, r'\b(?:draft|write|create|make)\b.{0,40}\b(?:message|reply|email|mail)\b'),
    ('how long until it is done', 30, r'\bhow long\b|\bwhen (?:will|is) it (?:be )?(?:done|ready)\b'),
    ('where are we', 15, r'\bwhere are we\b|\bwhat.?s? (?:is )?(?:the )?status\b|^status\b'))}


def has_end(t):
    w = t.split()
    if len(w) > 400:      # a long paste is mostly text of other people: only the first and the last words count
        t = ' '.join(w[:60]) + ' . ' + ' '.join(w[-120:])
    return any(r.search(t) for r in DONE)


# ---------- reading ----------
def when(d):
    try:
        t = dt.datetime.fromisoformat(str(d.get('timestamp'))[:19] + '+00:00')
        return t
    except ValueError:
        return None


def rows(path, since, until):
    """Entries of one file that can matter, with a mark if they are inside the period."""
    try:
        f = open(path, 'rb')
    except OSError:
        return
    with f:
        for raw in f:
            if not (b'"user"' in raw or b'"assistant"' in raw or b'queued_command' in raw or b'compact_boundary' in raw):
                continue
            try:
                d = json.loads(raw)
            except ValueError:
                continue
            t = when(d) if isinstance(d, dict) else None
            if t and t <= until:
                yield t, t >= since, d


def files(root, since):
    for folder, _, names in os.walk(root):        # links to other folders are not followed
        for n in names:
            p = os.path.join(folder, n)
            try:
                if n.endswith('.jsonl') and not os.path.islink(p) and os.path.getmtime(p) >= since.timestamp():
                    yield p
            except OSError:
                pass


def count(root, days, until=None):
    until = until or dt.datetime.now(dt.timezone.utc)
    since = until - dt.timedelta(days=days)
    found, first, cut, usage = {True: [], False: []}, set(), set(), {}
    for path in sorted(files(root, since)):
        rel = os.path.relpath(path, root).split(os.sep)
        helper = len(rel) > 2                      # project/chat/subagents/... belongs to a helper
        chat = os.path.splitext(rel[-1])[0]
        for t, inside, d in rows(path, since, until):
            if d.get('type') == 'assistant':
                m = d.get('message') or {}
                out, name = (m.get('usage') or {}).get('output_tokens'), str(m.get('model') or '')
                if inside and isinstance(out, int) and re.fullmatch(r'claude-[a-z0-9.\-]{2,40}', name):
                    k = m.get('id') or d.get('uuid')
                    old = usage.get(k)
                    usage[k] = (name, helper or bool(d.get('isSidechain')), max(out, old[2] if old else 0))
                continue
            if helper:
                continue
            if inside and (d.get('isCompactSummary') or d.get('subtype') == 'compact_boundary'):
                cut.add(chat)
            for strict in (True, False):
                x = typed(d, strict)
                if x is not None:
                    found[strict].append((t, (path, strict) in first, chat, d.get('uuid'), inside, x))
                    first.add((path, strict))
    exact = bool(found[True])
    P, seen = [], set()
    for t, later, chat, uid, inside, x in sorted(found[exact], key=lambda r: (r[0], r[1])):
        text = (t, hashlib.sha256(x.encode('utf-8', 'ignore')).digest())
        if (uid and uid in seen) or text in seen:     # a copied chat counts once
            continue
        seen.update((uid, text))
        if inside:
            P.append((chat, not later, x))
    return report(P, cut, usage, since, until, days, exact)


def report(P, cut, usage, since, until, days, exact):
    out = []

    def add(key, n, base, what, method):
        out.append({'id': key, 'count': n, 'base': base, 'percent': round(100 * n / base, 1) if base else None, 'baseIs': what, 'method': method})

    lang = collections.Counter(language(x) for _, _, x in P)
    english = lang['english'] >= lang['other'] and lang['english'] > 0
    per_chat = collections.Counter(c for c, _, _ in P)
    if english:
        op = [x for _, opener, x in P if opener and len(x.split()) >= 8 and TASK.search(x)]
        add('openers_without_done_rule', sum(not has_end(x) for x in op), len(op), 'first prompts of a chat that ask for work, 8 words or more',
            'English patterns. Counted when no end that can be checked is found: "done when", a number of results, or a proof.')
        add('too_complicated', sum(len(x.split()) <= 40 and bool(LOST.search(x)) for _, _, x in P), len(P), 'typed prompts',
            'English patterns, 40 words or fewer: "too complicated", "simpler", "I don\'t understand", "explain again" and the like.')
        rep = {k: sum(len(x.split()) <= n and bool(r.search(x)) for _, _, x in P) for k, (n, r) in REPEAT.items()}
        for k, n in sorted(rep.items(), key=lambda kv: -kv[1]):
            if n >= SAME:
                add('repeated: ' + k, n, len(P), 'typed prompts', 'English patterns for a fixed kind of request.')
    add('long_chats', sum(v > LONG for v in per_chat.values()), len(per_chat), 'chats with a typed prompt', 'More than %d typed prompts in this period.' % LONG)
    add('summarised_chats', len(cut & set(per_chat)), len(per_chat), 'chats with a typed prompt', 'Claude shortened the chat because it was full, or on request.')
    same = collections.Counter(hashlib.sha256(' '.join(re.findall(r'\w+', x.lower())).encode('utf-8', 'ignore')).digest() for _, _, x in P if len(x.split()) >= 3)
    add('same_words_again', sum(v for v in same.values() if v >= SAME), sum(same.values()), 'typed prompts of 3 words or more',
        'The same words, typed %d times or more. Works in any language.' % SAME)
    total = sum(u[2] for u in usage.values())
    add('share_of_helpers', sum(u[2] for u in usage.values() if u[1]), total, 'tokens that Claude wrote', 'Tokens written by helpers (subagents). Works in any language.')
    models = collections.Counter()
    for name, _, n in usage.values():
        models[name] += n
    notes = []
    if not P:
        notes.append('No typed prompts found in this period. Make no statement about habits.')
    elif not english:
        notes.append('Most prompts are not in English. The word patterns are English, so only counts that need no words are given.')
    elif lang['other'] > 0:
        notes.append('Some prompts are not in English. The counts with English patterns are too low for them.')
    if P and not exact:
        notes.append('The files do not say who wrote each prompt. The number of typed prompts is an estimate.')
    if any(0 < x['base'] < 20 for x in out if x['id'] != 'share_of_helpers'):
        notes.append('A base under 20 is small. Say so when you use that count.')
    return {'from': since.astimezone().date().isoformat(), 'to': until.astimezone().date().isoformat(), 'days': days, 'typedPrompts': len(P), 'chats': len(per_chat),
            'language': {k: lang[k] for k in ('english', 'other', 'unclear')}, 'habits': out,
            'models': [{'model': k, 'percentOfTokensWritten': round(100 * v / total, 1)} for k, v in models.most_common(6)] if total else [],
            'notes': notes + ['Counts by simple patterns, not a judgement. Say "about".']}


def main():
    a, days = sys.argv[1:], 28
    root = os.path.join(os.environ.get('CLAUDE_CONFIG_DIR') or os.path.expanduser('~/.claude'), 'projects')
    if '--days' in a:
        days = max(1, min(365, int(a[a.index('--days') + 1])))
    if '--root' in a:
        root = a[a.index('--root') + 1]
    if not os.path.isdir(root):
        print(json.dumps({'habits': [], 'notes': ['No Claude chats found on this computer. Make no statement about habits.']}))
        return
    print(json.dumps(count(root, days), indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
