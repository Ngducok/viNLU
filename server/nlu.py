import json
import time
import unicodedata
from pathlib import Path

import numpy as np

UNK = 1


def sigmoid(x):
    return 1 / (1 + np.exp(-x))


def softmax(x):
    e = np.exp(x - x.max())
    return e / e.sum()


def split(text):
    return unicodedata.normalize("NFC", text).split()


def spans(words, tags):
    out = []

    for i, (word, tag) in enumerate(zip(words, tags)):
        kind = tag[2:]
        last = out[-1] if out else None
        if tag.startswith("I-") and last and last["type"] == kind and last["end"] == i:
            last["text"] += f" {word}"
            last["end"] = i + 1
        elif tag != "O":
            out.append({"type": kind, "text": word, "start": i, "end": i + 1})

    return out


def lstm(xs, w, key, reverse):
    size = w[f"{key}.hh"].shape[1]
    h = np.zeros(size, np.float32)
    c = np.zeros(size, np.float32)
    out = np.zeros((len(xs), size), np.float32)
    steps = range(len(xs) - 1, -1, -1) if reverse else range(len(xs))

    for t in steps:
        g = w[f"{key}.ih"] @ xs[t] + w[f"{key}.hh"] @ h + w[f"{key}.b"]
        i, f, z, o = np.split(g, 4)
        c = sigmoid(f) * c + sigmoid(i) * np.tanh(z)
        h = sigmoid(o) * np.tanh(c)
        out[t] = h

    return out


class Model:
    def __init__(self, folder):
        folder = Path(folder)
        self.meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
        flat = np.frombuffer((folder / "weights.bin").read_bytes(), dtype=np.float16).astype(np.float32)
        self.w = {}
        for t in self.meta["tensors"]:
            size = int(np.prod(t["shape"]))
            self.w[t["name"]] = flat[t["offset"]:t["offset"] + size].reshape(t["shape"])
        self.ids = {word: i for i, word in enumerate(self.meta["vocab"])}

    def encode(self, ids):
        xs = self.w["emb"][ids]
        for layer in range(self.meta["layers"]):
            fwd = lstm(xs, self.w, f"l{layer}", False)
            bwd = lstm(xs, self.w, f"l{layer}r", True)
            xs = np.concatenate([fwd, bwd], -1)
        return xs

    def predict(self, text, k=3):
        start = time.perf_counter()
        words = split(text)
        keys = [word.lower() for word in words]
        xs = self.encode([self.ids.get(key, UNK) for key in keys])

        probs = softmax(self.w["intent.w"] @ xs.mean(0) + self.w["intent.b"])
        best = np.argsort(-probs, kind="stable")[:k]
        logits = xs @ self.w["slot.w"].T + self.w["slot.b"]
        tags = [self.meta["tags"][i] for i in logits.argmax(-1)]
        names = self.meta["intents"]

        return {
            "text": text,
            "words": words,
            "intent": names[best[0]],
            "confidence": round(float(probs[best[0]]), 4),
            "top": [{"intent": names[i], "prob": round(float(probs[i]), 4)} for i in best],
            "tags": tags,
            "slots": spans(words, tags),
            "unknown": [word for word, key in zip(words, keys) if key not in self.ids],
            "ms": round(1000 * (time.perf_counter() - start), 2),
        }
