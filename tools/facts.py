import argparse
import json
import sys
import unicodedata
from pathlib import Path

import numpy as np
import pandas as pd
import pyarrow.parquet as pq
from huggingface_hub import hf_hub_download
from seqeval.metrics import f1_score

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "code"))
sys.path.insert(0, str(Path(__file__).parent))

from data import REPO, REV, build_examples
from export import forward


def parse():
    p = argparse.ArgumentParser()
    p.add_argument("--data", help="thư mục chứa train/validation/test.parquet; bỏ trống để tải từ Hugging Face")
    p.add_argument("--model", default="public/model")
    p.add_argument("--out", default="src/data/facts.json")
    p.add_argument("--misses", type=int, default=6)
    return p.parse_args()


def strip(text):
    text = text.replace("đ", "d").replace("Đ", "D")
    bare = "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn")
    return unicodedata.normalize("NFC", bare)


def files(data):
    for split in ("train", "validation", "test"):
        if data:
            yield split, Path(data) / f"{split}.parquet"
        else:
            name = f"vi-VN/{split}/0000.parquet"
            yield split, Path(hf_hub_download(repo_id=REPO, filename=name, repo_type="dataset", revision=REV))


def labels(path):
    info = json.loads(pq.read_schema(path).metadata[b"huggingface"])
    return info["info"]["features"]["intent"]["names"]


def weights(model):
    meta = json.loads((model / "meta.json").read_text(encoding="utf-8"))
    flat = np.frombuffer((model / "weights.bin").read_bytes(), dtype=np.float16).astype(np.float32)
    w = {}
    for t in meta["tensors"]:
        size = int(np.prod(t["shape"]))
        w[t["name"]] = flat[t["offset"]:t["offset"] + size].reshape(t["shape"])
    return meta, w


def score(meta, w, test, names, change):
    vocab = {word: i for i, word in enumerate(meta["vocab"])}
    ok_i = ok_j = 0
    gold, pred, misses = [], [], []
    hits = {}

    for ex in test:
        tokens = [change(t) for t in ex["tokens"]]
        li, ls = forward(w, meta["layers"], [vocab.get(t, 1) for t in tokens])
        probs = np.exp(li - li.max())
        probs /= probs.sum()
        name = meta["intents"][int(probs.argmax())]
        tags = [meta["tags"][int(i)] for i in ls.argmax(-1)]
        truth = names[ex["intent"]]

        ok_i += name == truth
        seen, won = hits.get(truth.split("_")[0], (0, 0))
        hits[truth.split("_")[0]] = (seen + 1, won + (name == truth))
        ok_j += name == truth and tags == ex["tags"]
        gold.append(ex["tags"])
        pred.append(tags)
        if name != truth and len(tokens) <= 8:
            misses.append({"text": " ".join(tokens), "gold": truth, "pred": name, "prob": round(float(probs.max()), 3)})

    n = len(test)
    rates = {"intent_acc": 100 * ok_i / n, "slot_f1": 100 * f1_score(gold, pred), "joint_acc": 100 * ok_j / n}
    return {k: round(v, 2) for k, v in rates.items()}, misses, hits


def main():
    args = parse()
    meta, w = weights(Path(args.model))
    found = dict(files(args.data))
    splits = {split: build_examples(pd.read_parquet(path)) for split, path in found.items()}
    names = labels(found["test"])

    test = splits["test"]
    base, misses, hits = score(meta, w, test, names, lambda t: t)
    bare, _, _ = score(meta, w, test, names, strip)
    train = {}
    for ex in splits["train"]:
        key = names[ex["intent"]].split("_")[0]
        train[key] = train.get(key, 0) + 1

    vocab = set(meta["vocab"])
    tokens = [t for ex in test for t in ex["tokens"]]
    fused = sum(int(np.prod(t["shape"])) for t in meta["tensors"] if t["name"].startswith("l") and t["name"].endswith(".b"))

    facts = {
        "splits": {k: len(v) for k, v in splits.items()},
        "domains": [
            {"name": d, "train": train.get(d, 0), "test": hits[d][0], "acc": round(100 * hits[d][1] / hits[d][0], 2)}
            for d in sorted({n.split("_")[0] for n in meta["intents"]})
        ],
        "slots": len({t[2:] for t in meta["tags"] if t != "O"}),
        "params": int(sum(v.size for v in w.values())) + fused,
        "bytes": (Path(args.model) / "weights.bin").stat().st_size,
        "oov": round(100 * sum(t not in vocab for t in tokens) / len(tokens), 2),
        "test": base,
        "bare": bare,
        "misses": sorted(misses, key=lambda m: -m["prob"])[:args.misses],
    }

    Path(args.out).write_text(json.dumps(facts, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in facts.items() if k != "misses"}, ensure_ascii=False))


if __name__ == "__main__":
    main()
