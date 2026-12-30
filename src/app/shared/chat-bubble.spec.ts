import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CONTACT_LINKS } from '../data/contact';
import { PortfolioStore } from '../state/portfolio-store';
import { ChatBubble } from './chat-bubble';

describe('ChatBubble', () => {
  let fixture: ComponentFixture<ChatBubble>;
  let host: HTMLElement;
  let store: PortfolioStore;

  const bubble = (): HTMLButtonElement => host.querySelector('.bubble')!;
  const panel = (): HTMLElement | null => host.querySelector('[role=dialog]');
  const open = (): void => {
    bubble().click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatBubble);
    host = fixture.nativeElement;
    document.body.append(host);
    store = TestBed.inject(PortfolioStore);
    fixture.detectChanges();
  });

  it('opens and closes with its button', () => {
    expect(panel()).toBeNull();
    open();
    expect(bubble().getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(panel());
    open();
    expect(panel()).toBeNull();
  });

  it('offers every contact link', () => {
    open();
    const links = [...host.querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      CONTACT_LINKS.map(({ href }) => href),
    );
    expect(links.map((link) => link.textContent)).toEqual([
      'Email me',
      'Call me',
      'LinkedIn',
      'GitHub',
    ]);
  });

  it('keeps Escape for itself while it is open', () => {
    let reachedPage = 0;
    const count = (): number => reachedPage++;
    document.addEventListener('keydown', count);
    const escape = (): void => {
      const target = document.activeElement ?? bubble();
      target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
    };
    open();
    escape();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(bubble());
    expect(reachedPage).toBe(0);
    escape();
    expect(reachedPage).toBe(1);
    document.removeEventListener('keydown', count);
  });

  it('closes for a click elsewhere but not for one inside', () => {
    open();
    panel()!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(panel()).not.toBeNull();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('closes when the page changes and leaves the Contact page alone', () => {
    open();
    store.openTab('skills');
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(host.hasAttribute('inert')).toBe(false);
    store.openTab('contact');
    fixture.detectChanges();
    expect(host.hasAttribute('inert')).toBe(true);
  });
});
