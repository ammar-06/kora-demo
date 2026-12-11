import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Stage from "@/components/Stage";
import Tool from "@/components/Tool";
import Paths from "@/components/Paths";
import Breath from "@/components/Breath";
import Method from "@/components/Method";
import Community from "@/components/Community";
import JoinList from "@/components/JoinList";
import SectionSnap from "@/components/SectionSnap";

// The partner design's order: the tool, a new way to move, the movements, meet it, who it is for,
// breathe, the method, bring it to your community, stay in the loop.
export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Stage />
      <Tool />
      <Paths />
      <Breath />
      <Method />
      <Community />
      <JoinList />
      <SectionSnap />
    </>
  );
}
