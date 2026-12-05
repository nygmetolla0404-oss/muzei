#!/usr/bin/env python3
"""Аудиогид жасау: js/narr.js ішіндегі мәтіндерді қазақша дауыспен mp3-ке айналдырады.
   Орнату:  pip install edge-tts
   Іске қосу: python3 tools/make_audio.py          (тек жоқ файлдарды жасайды)
              python3 tools/make_audio.py --force  (бәрін қайта жасайды)
              python3 tools/make_audio.py e_tenge  (бір кілтті қайта жасайды)
   Дауыстар: a — kk-KZ-AigulNeural (әйел), d — kk-KZ-DauletNeural (ер)."""
import asyncio, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "audio")
VOICES = {"a": "kk-KZ-AigulNeural", "d": "kk-KZ-DauletNeural"}


def load():
    src = open(os.path.join(ROOT, "js", "narr.js"), encoding="utf-8").read()
    body = src[src.index("{"): src.rindex("}") + 1]
    return json.loads(body)


async def one(key, item, sem):
    import edge_tts
    path = os.path.join(OUT, key + ".mp3")
    async with sem:
        for attempt in range(4):
            try:
                tts = edge_tts.Communicate(item["t"], VOICES[item.get("v", "a")], rate="-4%")
                await tts.save(path)
                if os.path.getsize(path) > 2000:
                    print("ok ", key, flush=True)
                    return
            except Exception as e:  # желі үзілсе қайталаймыз
                print("retry", key, e, flush=True)
                await asyncio.sleep(2 + attempt * 2)
        print("FAIL", key, flush=True)


async def main():
    os.makedirs(OUT, exist_ok=True)
    data = load()
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    todo = [k for k in data if (not args or k in args) and (force or args or not os.path.exists(os.path.join(OUT, k + ".mp3")))]
    print(len(todo), "файл жасалады")
    sem = asyncio.Semaphore(4)
    await asyncio.gather(*(one(k, data[k], sem) for k in todo))


if __name__ == "__main__":
    asyncio.run(main())
