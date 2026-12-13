import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Stage from "@/components/Stage";
import Tool from "@/components/Tool";
import ProductDiscovery from "@/components/ProductDiscovery";
import Paths from "@/components/Paths";
import Breath from "@/components/Breath";
import Method from "@/components/Method";
import Community from "@/components/Community";
import JoinList from "@/components/JoinList";
import FooterFit from "@/components/FooterFit";

// Approved sequence: hero, product introduction, foundations, audience journey,
// breath, then the retained movement demonstration and the remaining content.
export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Tool />
      <ProductDiscovery />
      <Paths />
      <Breath />
      <Stage />
      <Method />
      <Community />
      <JoinList />
      <FooterFit />
    </>
  );
}
