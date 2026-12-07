import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import AgentChat from "@/components/AgentChat";
import Workflow from "@/components/Workflow";
import Stack from "@/components/Stack";
import Demos from "@/components/Demos";
import Videos from "@/components/Videos";
import Process from "@/components/Process";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Services />
        <AgentChat />
        <Workflow />
        <Demos />
        <Videos />
        <Stack />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
