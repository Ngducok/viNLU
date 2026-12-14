import { intent } from "@/data/labels";
import { groups } from "@/lib/groups";
import { top, type Meta, type Trace } from "@/lib/model";

export type Stage = {
  name: string;
  say: (t: Trace, meta: Meta) => string;
};

function lost(t: Trace) {
  return t.oov.filter(Boolean).length;
}

function found(t: Trace) {
  return groups(t).filter((g) => g.type).length;
}

export const STAGES: Stage[] = [
  {
    name: "Tách từ",
    say: (t) => `Câu được cắt theo khoảng trắng thành ${t.words.length} từ, rồi đổi hết sang chữ thường.`,
  },
  {
    name: "Tra số",
    say: (t) =>
      lost(t)
        ? `Mỗi từ được thay bằng số thứ tự trong từ điển 3.678 từ. Có ${lost(t)} từ máy chưa gặp bao giờ, nên nó thành UNK.`
        : "Mỗi từ được thay bằng số thứ tự trong từ điển 3.678 từ. Từ nào trong câu này cũng có trong từ điển.",
  },
  {
    name: "Thành vector",
    say: () => "Mỗi số mở ra một dãy 200 con số mà máy đã học từ dữ liệu. Mỗi ô màu là một con số, xanh là dương, đỏ là âm.",
  },
  {
    name: "Đọc hai chiều",
    say: () => "Máy đọc câu từ trái sang phải rồi từ phải sang trái, để mỗi từ biết thêm các từ đứng quanh nó. Nửa trái mỗi ô là lượt xuôi, nửa phải là lượt ngược. Việc này lặp lại ở hai tầng.",
  },
  {
    name: "Gắn nhãn",
    say: (t) => {
      const n = found(t);
      const tail = n ? `Câu này có ${n} cụm.` : "Câu này không có cụm nào.";
      return `Mỗi từ nhận một nhãn: B mở đầu một cụm thông tin, I nối tiếp cụm đó, O là từ thường. ${tail}`;
    },
  },
  {
    name: "Chọn ý định",
    say: (t, meta) => {
      const [best] = top(t.probs, meta.intents, 1);
      return `Các cột được gộp thành một dãy số cho cả câu, rồi máy chấm điểm 60 ý định. Cao nhất là "${intent(best.name)}".`;
    },
  },
];
