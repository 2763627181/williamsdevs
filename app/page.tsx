import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import AgentChat from "@/components/AgentChat";
import Workflow from "@/components/Workflow";
import Stack from "@/components/Stack";
import Demos from "@/components/Demos";
import Projects from "@/components/Projects";
import Videos from "@/components/Videos";
import Process from "@/components/Process";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import BitChat from "@/components/BitChat";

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
        <Projects />
        <Videos />
        <Stack />
        <Process />
        <Contact />
      </main>
      <Footer />
      <BitChat />
    </>
  );
}
