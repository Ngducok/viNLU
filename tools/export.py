import argparse
import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / "DemoNLU_DeTai12" / "DemoNLU_DeTai12" / "app"

SAMPLES = [
    "đặt báo thức lúc 6 giờ sáng mai",
    "thời tiết ở hà nội ngày mai thế nào",
    "bật nhạc không lời",
    "cho tôi biết tin tức hôm nay",
    "dat bao thuc luc sau gio sang",
    "xyz qwe",
]


def parse():
    p = argparse.ArgumentParser()
    p.add_argument("--weights", default=str(APP / "bilstm_v2.npz"))
    p.add_argument("--meta", default=str(APP / "meta.json"))
    p.add_argument("--metrics", default=str(ROOT / "results" / "baseline_v2_metrics.json"))
    p.add_argument("--out", default="public/model")
    p.add_argument("--fixture", default="tests/fixture.json")
    return p.parse_args()


def depth(state):
    return sum(1 for k in state if k.startswith("lstm.weight_ih_l") and not k.endswith("_reverse"))


def tensors(state):
    out = {"emb": state["emb.weight"]}
    for layer in range(depth(state)):
        for suffix, key in (("", f"l{layer}"), ("_reverse", f"l{layer}r")):
            out[f"{key}.ih"] = state[f"lstm.weight_ih_l{layer}{suffix}"]
            out[f"{key}.hh"] = state[f"lstm.weight_hh_l{layer}{suffix}"]
            out[f"{key}.b"] = state[f"lstm.bias_ih_l{layer}{suffix}"] + state[f"lstm.bias_hh_l{layer}{suffix}"]
    out["intent.w"] = state["intent_head.weight"]
    out["intent.b"] = state["intent_head.bias"]
    out["slot.w"] = state["slot_head.weight"]
    out["slot.b"] = state["slot_head.bias"]
    return {k: v.astype(np.float16) for k, v in out.items()}


def pack(arrays):
    index, chunks, offset = [], [], 0
    for name, arr in arrays.items():
        index.append({"name": name, "shape": list(arr.shape), "offset": offset})
        chunks.append(arr.tobytes())
        offset += arr.size
    return index, b"".join(chunks)


def sigmoid(x):
    return 1 / (1 + np.exp(-x))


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


def forward(w, layers, ids):
    xs = w["emb"][ids]
    for layer in range(layers):
        xs = np.concatenate([lstm(xs, w, f"l{layer}", False), lstm(xs, w, f"l{layer}r", True)], -1)
    return w["intent.w"] @ xs.mean(0) + w["intent.b"], xs @ w["slot.w"].T + w["slot.b"]


def fixture(w, layers, vocab, intents, tags):
    cases = []
    for text in SAMPLES:
        ids = [vocab.get(t, 1) for t in text.split()]
        li, ls = forward(w, layers, ids)
        probs = np.exp(li - li.max())
        probs /= probs.sum()
        cases.append({
            "text": text,
            "intent": intents[int(probs.argmax())],
            "prob": round(float(probs.max()), 5),
            "tags": [tags[int(i)] for i in ls.argmax(-1)],
        })
    return cases


def main():
    args = parse()
    state = dict(np.load(args.weights))
    info = json.loads(Path(args.meta).read_text(encoding="utf-8"))
    vocab = info["vocab"]
    layers = depth(state)
    half = tensors(state)
    index, blob = pack(half)

    test = json.loads(Path(args.metrics).read_text(encoding="utf-8"))["test"]
    meta = {
        "vocab": [w for w, _ in sorted(vocab.items(), key=lambda kv: kv[1])],
        "intents": info["id2intent"],
        "tags": info["id2tag"],
        "hidden": int(state["lstm.weight_hh_l0"].shape[1]),
        "layers": layers,
        "tensors": index,
        "test": {k: round(v * 100, 2) for k, v in test.items()},
    }

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "weights.bin").write_bytes(blob)
    (out / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    weights = {k: v.astype(np.float32) for k, v in half.items()}
    fix = Path(args.fixture)
    fix.parent.mkdir(parents=True, exist_ok=True)
    cases = fixture(weights, layers, vocab, meta["intents"], meta["tags"])
    fix.write_text(json.dumps(cases, ensure_ascii=False, indent=2), encoding="utf-8")

    print(json.dumps({"vocab": len(vocab), "intents": len(meta["intents"]), "tags": len(meta["tags"]),
                      "bytes": len(blob), "test": meta["test"]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
