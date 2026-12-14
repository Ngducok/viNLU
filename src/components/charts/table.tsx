import s from "./charts.module.css";

type Props = { caption: string; head: string[]; rows: (string | number)[][] };

export function Table({ caption, head, rows }: Props) {
  return (
    <details className={s.table}>
      <summary>Xem bảng số liệu</summary>
      <table>
        <caption className="sr">{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
