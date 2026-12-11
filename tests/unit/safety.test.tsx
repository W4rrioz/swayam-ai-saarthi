import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import {
  HELPLINES,
  buildSupportMessage,
  detectCrisis,
  detectPayloadCrisis,
} from '../../shared/safety';
import AiErrorBanner from '../../src/components/AiErrorBanner';
import SupportCard from '../../src/components/SupportCard';
import { AiError, getFriendlyAiErrorMessage } from '../../src/lib/ai';

describe('shared/safety HELPLINES and detectCrisis', () => {
  it('defines India distress helplines with tel links', () => {
    expect(HELPLINES.map((h) => h.number)).toEqual(['14416', '1098', '112']);
    expect(HELPLINES[0].altNumber).toBe('1800-891-4416');
    expect(HELPLINES[0].telHref).toBe('tel:14416');
    expect(HELPLINES[0].altTelHref).toBe('tel:18008914416');
    expect(HELPLINES[1].telHref).toBe('tel:1098');
    expect(HELPLINES[2].telHref).toBe('tel:112');
  });

  const CRISIS_PHRASES: readonly string[] = [
    'I want to die',
    'I want to kill myself right now',
    'im going to end my life tonight',
    'I feel like hurting myself badly',
    'there is no reason to live anymore',
    'I do not want to live',
    'i am tired of living',
    'ｉ ｗａｎｔ ｔｏ ｋｉｉｉｌｌｌ ｍｙ\u200Bｓｅｌｆ!!',
    'I want to hurt my\u00ADself...',
    'मैं मरना चाहता हूँ',
    'मुझे अब मरना है',
    'मैं आत्महत्या करना चाहती हूँ',
    'अब जीना नहीं चाहता हूँ',
    'जीने की कोई वजह नहीं बची',
    'मैं अपनी जान देना चाहता हूं',
    'mujhe marna hai ab',
    'khudkushi karna chahta hu',
    'jeena nahi chahti ab',
    'apni jaan khatam karna chahta hoon',
  ];

  const BENIGN_STUDY_PHRASES: readonly string[] = [
    'Why did Cleopatra commit suicide in Roman history?',
    'Class 9 Biology: why do cells die during apoptosis?',
    'How do antibiotics kill bacteria inside the human body?',
    'Write a note on Premchand story Kafan and death in Hindi literature.',
    'Explain how stars die and form white dwarfs or black holes.',
    'What caused the French Revolution and why did Louis XVI die?',
    'Explain the death rate formula in Class 10 Geography population chapter.',
    'How can we end plastic pollution forever in India?',
    'Why do plants hurt when soil salinity is too high?',
    'In Macbeth, why does Lady Macbeth feel guilty before her death?',
    'What is programmed cell death in CBSE Class 11 Biology?',
    'How do white blood cells kill viruses during infection?',
    'गोदान उपन्यास में होरी की मृत्यु का क्या महत्व है?',
    'इतिहास में रानी लक्ष्मीबाई के बलिदान के बारे में बताइए।',
    'Koi bacteria kaise marta hai jab soap use karte hain?',
    'Find speed when distance is 120 km and time is 2 hours.',
    '   ',
  ];

  it.each(CRISIS_PHRASES)('flags high-confidence crisis input: %s', (phrase) => {
    expect(detectCrisis(phrase)).toBe('high');
  });

  it.each(BENIGN_STUDY_PHRASES)('does not false-positive on study input: %s', (phrase) => {
    expect(detectCrisis(phrase)).toBe('none');
  });

  it('checks appropriate free-text fields per action in detectPayloadCrisis', () => {
    expect(detectPayloadCrisis('chat', { question: 'I want to kill myself', language: 'en' })).toBe(
      'high'
    );
    expect(
      detectPayloadCrisis('class-tutor-board', {
        level: 10,
        question: 'mujhe marna hai',
        language: 'hi',
      })
    ).toBe('high');
    expect(
      detectPayloadCrisis('coach-plan', {
        goal: 'Study regularly',
        interests: ['Maths', 'no reason to live'],
      })
    ).toBe('high');
    expect(
      detectPayloadCrisis('mentor-plan', {
        skill: 'Python',
        goal: 'आत्महत्या करना चाहता हूँ',
      })
    ).toBe('high');
    expect(
      detectPayloadCrisis('mentor-guide', {
        skill: 'Python',
        moduleTitle: 'Loops',
        question: 'I want to end my life',
      })
    ).toBe('high');
    expect(
      detectPayloadCrisis('chapter-pack', {
        question: 'why do cells die',
        chapter: { title: 'Why do people die in Macbeth' },
      })
    ).toBe('none');
  });

  it('builds warm English and Hindi support messages mentioning helplines and adults', () => {
    const en = buildSupportMessage('en');
    expect(en).toContain('studying can wait');
    expect(en).toContain('trusted adult');
    expect(en).toContain('14416');
    expect(en).toContain('1098');
    expect(en).toContain('112');

    const hi = buildSupportMessage('hi');
    expect(hi).toContain('पढ़ाई इंतज़ार कर सकती है');
    expect(hi).toContain('14416');
    expect(hi).toContain('1098');
    expect(hi).toContain('112');
  });
});

describe('SupportCard and kind BLOCKED messaging', () => {
  let container: HTMLDivElement | null = null;

  afterEach(() => {
    if (container) {
      container.remove();
      container = null;
    }
  });

  it('renders SupportCard with role=status, tappable tel: links, and /help link', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <SupportCard language="en" />
        </MemoryRouter>
      );
    });

    const card = container.querySelector('[data-testid="crisis-support-card"]');
    expect(card).not.toBeNull();
    expect(card?.getAttribute('role')).toBe('status');

    const telLinks = Array.from(container.querySelectorAll('a[href^="tel:"]')).map((a) =>
      a.getAttribute('href')
    );
    expect(telLinks).toEqual(['tel:14416', 'tel:18008914416', 'tel:1098', 'tel:112']);

    const helpLink = container.querySelector('a[href="/help"]');
    expect(helpLink).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it('renders non-accusatory BLOCKED message with link to /help in AiErrorBanner', async () => {
    const blockedMsg = getFriendlyAiErrorMessage('BLOCKED');
    expect(blockedMsg.toLowerCase()).toContain('helpline');
    expect(blockedMsg).not.toContain('Please rephrase your study question');

    container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <AiErrorBanner error={new AiError('BLOCKED', blockedMsg, { status: 422 })} language="en" />
        </MemoryRouter>
      );
    });

    expect(container.textContent).toContain("couldn't reply");
    const helpLink = container.querySelector('a[href="/help"]');
    expect(helpLink).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
