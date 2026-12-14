import { Backdrop } from "@/components/backdrop";
import { Calm } from "@/components/bits/calm";
import { Hero } from "@/components/hero/hero";
import { How } from "@/components/how/how";
import { Nav } from "@/components/nav";
import { Data } from "@/components/sections/data";
import { Footer } from "@/components/sections/footer";
import { Results } from "@/components/sections/results";
import { SentenceProvider } from "@/components/sentence";
import { TipProvider } from "@/components/tip";

export default function Page() {
  return (
    <Calm>
      <SentenceProvider>
        <TipProvider>
          <Backdrop />
          <Nav />
          <main>
            <Hero />
            <How />
            <Results />
            <Data />
          </main>
          <Footer />
        </TipProvider>
      </SentenceProvider>
    </Calm>
  );
}
