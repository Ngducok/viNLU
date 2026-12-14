"use client";

import { useEffect, useState } from "react";
import { Logo, Moon, Sun } from "./icons";
import { flip, useTheme } from "./theme";
import s from "./nav.module.css";

const LINKS = [
  { id: "try", label: "Thử" },
  { id: "how", label: "Cách hoạt động" },
  { id: "results", label: "Kết quả" },
  { id: "data", label: "Dữ liệu" },
];

function useSolid() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return solid;
}

function useActive() {
  const [active, setActive] = useState("");

  useEffect(() => {
    const list = [...document.querySelectorAll<HTMLElement>("main > section[id]")];
    const on = () => {
      const line = window.innerHeight * 0.45;
      setActive(list.filter((el) => el.getBoundingClientRect().top <= line).at(-1)?.id ?? "");
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return active;
}

export function Nav() {
  const theme = useTheme();
  const solid = useSolid();
  const active = useActive();

  return (
    <header className={s.nav} data-solid={solid}>
      <div className={`wrap ${s.bar}`}>
        <a href="#try" className={s.brand} aria-label="ViNLU, về đầu trang">
          <Logo />
          <span>ViNLU</span>
        </a>

        <nav className={s.links} aria-label="Mục lục">
          {LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} aria-current={active === l.id ? "true" : undefined}>
              {l.label}
            </a>
          ))}
        </nav>

        <button type="button" className={s.theme} onClick={flip} aria-label="Đổi giao diện sáng tối">
          {theme === "dark" ? <Sun /> : <Moon />}
        </button>
      </div>
    </header>
  );
}
