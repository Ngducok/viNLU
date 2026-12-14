import type { ReactNode } from "react";
import facts from "@/data/facts.json";
import { intent } from "@/data/labels";
import { EXAMPLES } from "@/data/samples";
import { megabytes, millions } from "@/lib/format";
import { Blur } from "../bits/blur";
import { Marquee } from "../bits/marquee";
import { Spot } from "../bits/spot";
import { Logo } from "../icons";
import s from "./sections.module.css";

const PICKS = ["alarm_set", "weather_query", "play_music", "calendar_set", "iot_hue_lightoff", "email_sendemail", "transport_ticket", "news_query", "takeaway_order", "qa_factoid"];

const PAGES = [
  { href: "#try", label: "Thử một câu" },
  { href: "#how", label: "Cách hoạt động" },
  { href: "#results", label: "Kết quả" },
  { href: "#data", label: "Dữ liệu" },
];

const REFS = [
  { href: "https://github.com/alexa/massive", label: "Bộ dữ liệu MASSIVE" },
  { href: "https://huggingface.co/datasets/AmazonScience/massive", label: "MASSIVE trên Hugging Face" },
  { href: "https://www.manning.com/books/real-world-natural-language-processing", label: "Real-World Natural Language Processing" },
];

const MODEL = [
  "BiLSTM hai chiều, 2 tầng",
  `${millions(facts.params)} tham số, ${megabytes(facts.bytes)}`,
  `60 ý định, ${facts.slots} loại thông tin`,
  "Chạy trong trình duyệt, không gửi câu đi đâu",
];

function Band({ items }: { items: string[] }) {
  return items.map((x) => (
    <span key={x} className={s.item}>
      {x}
      <i />
    </span>
  ));
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={s.col}>
      <h3>{title}</h3>
      <ul>{children}</ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className={s.footer}>
      <Marquee rows={[<Band key="say" items={EXAMPLES} />, <Band key="mean" items={PICKS.map(intent)} />]} />

      <div className="wrap">
        <Spot className={s.cta}>
          <div>
            <h2>
              <Blur text="Còn câu nào muốn thử?" />
            </h2>
            <p>Gõ câu của bạn ở đầu trang rồi bấm Phân tích. Máy sẽ chạy lại cả 6 bước cho câu đó.</p>
          </div>
          <a href="#try" className={s.go}>
            Gõ câu khác
          </a>
        </Spot>

        <div className={s.cols}>
          <div className={s.brand}>
            <Logo />
            <p>
              <b>ViNLU</b>
              Đồ án môn Xử lý ngôn ngữ tự nhiên, Đề tài 12. Nhận diện ý định và trích thông tin cho câu tiếng Việt.
            </p>
          </div>

          <Column title="Trong trang">
            {PAGES.map((x) => (
              <li key={x.href}>
                <a href={x.href}>{x.label}</a>
              </li>
            ))}
          </Column>

          <Column title="Nguồn">
            {REFS.map((x) => (
              <li key={x.href}>
                <a href={x.href} target="_blank" rel="noreferrer">
                  {x.label}
                </a>
              </li>
            ))}
          </Column>

          <Column title="Mô hình">
            {MODEL.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </Column>
        </div>

        <div className={s.base}>
          <p>© 2026 Nhóm Đề tài 12</p>
          <p>
            Hiệu ứng chuyển từ{" "}
            <a href="https://reactbits.dev" target="_blank" rel="noreferrer">
              React Bits
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
