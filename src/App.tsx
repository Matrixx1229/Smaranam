/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CardsPageTab, CardsSection } from './components/CardsSection';
import { CraftWidgets } from './components/CraftWidgets';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Preloader } from './components/Preloader';
import { VideoSection } from './components/VideoSection';

export default function App() {
  const [heroReady, setHeroReady] = useState(false);
  const [cardsTab, setCardsTab] = useState<CardsPageTab>('cards');
  const [specialsHighlighted, setSpecialsHighlighted] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setHeroReady(true);
  }, []);

  const handleOpenSpecials = useCallback(() => {
    setSpecialsHighlighted(true);
    setCardsTab('magazine');
    document.getElementById('cards')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#050505] text-white">
      <Preloader onComplete={handlePreloaderComplete} />
      <Header />
      <main>
        <Hero ready={heroReady} onOpenSpecials={handleOpenSpecials} />
        <CardsSection
          activeTab={cardsTab}
          onTabChange={setCardsTab}
          specialsHighlighted={specialsHighlighted}
        />
        <CraftWidgets />
        <VideoSection />
        <AboutSection />
      </main>
      <Footer />
    </div>
  );
}
