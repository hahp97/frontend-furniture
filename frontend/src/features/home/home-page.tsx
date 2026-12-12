import { HomeHero } from "./components/home-hero";
import { HomePromotions } from "./components/home-promotions";
import { HomeSelection } from "./components/home-selection";

export function HomePage() {
  return (
    <main>
      <HomeHero />
      <HomeSelection />
      <HomePromotions />
    </main>
  );
}
