import facts from "@/data/facts.json";
import { intent, topic } from "@/data/labels";
import { count, percent, rate } from "@/lib/format";
import { Blur } from "../bits/blur";
import { Fade } from "../bits/fade";
import { Spot } from "../bits/spot";
import { Columns } from "../charts/columns";
import { Domains } from "../charts/domains";
import { Ring } from "../charts/ring";
import { Check, Cross } from "../icons";
import s from "./sections.module.css";

function extremes() {
  const sorted = [...facts.domains].sort((a, b) => b.acc - a.acc);
  const best = sorted[0];
  const worst = sorted.at(-1)!;
  return `${topic(best.name)} dễ đoán nhất (${rate(best.acc)}), ${topic(worst.name).toLowerCase()} khó nhất (${rate(worst.acc)})`;
}

function Misses() {
  return (
    <Fade className={s.misses}>
      <h3 className={s.h3}>Sai mà vẫn rất tự tin</h3>
      <p className={s.note}>Các câu này máy đoán sai với độ tin gần như tuyệt đối. Gạch đỏ là ý định máy chọn.</p>
      <ul>
        {facts.misses.map((m) => (
          <Spot as="li" key={m.text}>
            <p className={s.said}>"{m.text}"</p>
            <p className={s.right}>
              <Check />
              Đúng ra là {intent(m.gold)}
            </p>
            <p className={s.wrong}>
              <Cross />
              <s>{intent(m.pred)}</s>
              <span>chắc {percent(m.prob)}</span>
            </p>
          </Spot>
        ))}
      </ul>
    </Fade>
  );
}

export function Results() {
  const { test, bare } = facts;

  return (
    <section id="results" className={`section ${s.veil}`}>
      <div className="wrap">
        <header className="heading">
          <h2>
            <Blur text="Máy đoán đúng bao nhiêu" />
          </h2>
          <p>Kiểm tra trên {count(facts.splits.test)} câu mà mô hình chưa từng thấy lúc học.</p>
        </header>

        <Fade className={s.rings}>
          <Ring value={test.intent_acc} label="Đúng ý định" note="Câu được đoán đúng việc người dùng muốn làm." />
          <Ring value={test.slot_f1} label="Đúng thông tin" note="Điểm F1 khi lấy ra các cụm như giờ, ngày, địa điểm." />
          <Ring value={test.joint_acc} label="Đúng trọn câu" note="Cả ý định lẫn mọi nhãn từ đều khớp." />
        </Fade>

        <Fade className={s.pair}>
          <Columns
            title={`Bỏ dấu, tỷ lệ đúng ý định rơi từ ${rate(test.intent_acc)} xuống ${rate(bare.intent_acc)}`}
            names={["Có dấu", "Không dấu"]}
            groups={[
              { label: "Đúng ý định", values: [test.intent_acc, bare.intent_acc] },
              { label: "Đúng thông tin", values: [test.slot_f1, bare.slot_f1] },
              { label: "Đúng trọn câu", values: [test.joint_acc, bare.joint_acc] },
            ]}
          />
          <Domains title={extremes()} list={facts.domains} mean={test.intent_acc} />
        </Fade>

        <Misses />
      </div>
    </section>
  );
}
