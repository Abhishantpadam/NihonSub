import React from 'react';

export default function Hero() {
  return (
    <section className="ns-hero" aria-labelledby="hero-heading">
      <h1 id="hero-heading" className="ns-hero-title">
        Generate Japanese
        <br />
        Video Subtitles <span className="ns-hero-accent">with AI</span>
      </h1>
      <p className="ns-hero-desc">
        Upload your Japanese video, choose a language, and get accurate, synchronized subtitles in seconds.
      </p>
      <div className="ns-hero-divider" aria-hidden="true" />
    </section>
  );
}
