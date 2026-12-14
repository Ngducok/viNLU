import facts from "@/data/facts.json";
import { count, megabytes, millions } from "@/lib/format";
import { Blur } from "../bits/blur";
import { Fade } from "../bits/fade";
import { Segments } from "../charts/segments";
import s from "./sections.module.css";

const LIMITS = [
  "Chỉ chọn trong 60 ý định có sẵn. Câu ngoài phạm vi vẫn bị xếp vào một ý định gần nhất.",
  "Từ ngoài từ điển 3.678 từ đều thành UNK, nên tên riêng và từ mới dễ bị bỏ sót.",
  "Mất dấu hoặc gõ sai làm kết quả tệ đi rất nhiều, như biểu đồ ở trên.",
];

export function Data() {
  const total = facts.splits.train + facts.splits.validation + facts.splits.test;

  return (
    <section id="data" className={`section ${s.solid}`}>
      <div className="wrap">
        <header className="heading">
          <h2>
            <Blur text="Dữ liệu và mô hình" />
          </h2>
          <p>
            {count(total)} câu tiếng Việt trong bộ MASSIVE của Amazon, mỗi câu đã được gắn sẵn ý định và các cụm thông tin.
          </p>
        </header>

        <Fade>
          <Segments
            title="Cách chia dữ liệu"
            parts={[
              { name: "Để học", value: facts.splits.train },
              { name: "Để chỉnh", value: facts.splits.validation },
              { name: "Để kiểm tra", value: facts.splits.test },
            ]}
          />
        </Fade>

        <Fade className={s.spec}>
          <dl>
            <div>
              <dt>Từ điển</dt>
              <dd>{count(3678)} từ</dd>
            </div>
            <div>
              <dt>Từ lạ khi kiểm tra</dt>
              <dd>{facts.oov.toLocaleString("vi-VN")}%</dd>
            </div>
            <div>
              <dt>Ý định</dt>
              <dd>60, thuộc {facts.domains.length} chủ đề</dd>
            </div>
            <div>
              <dt>Loại thông tin</dt>
              <dd>{facts.slots}</dd>
            </div>
            <div>
              <dt>Tham số</dt>
              <dd>{millions(facts.params)}</dd>
            </div>
            <div>
              <dt>Dung lượng</dt>
              <dd>{megabytes(facts.bytes)}</dd>
            </div>
          </dl>

          <div className={s.limits}>
            <h3 className={s.h3}>Giới hạn</h3>
            <ul>
              {LIMITS.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </Fade>
      </div>
    </section>
  );
}
