import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PortfolioStore } from '../state/portfolio-store';
import { focusOnArrival } from './focus-on-arrival';

describe('focusOnArrival', () => {
  let store: PortfolioStore;
  let target: HTMLButtonElement;
  let other: HTMLButtonElement;

  beforeEach(() => {
    vi.useFakeTimers();
    target = document.createElement('button');
    other = document.createElement('button');
    document.body.append(target, other);
    // A disabled button cannot take the focus, just like one on a page that is still hidden.
    target.disabled = true;
    store = TestBed.inject(PortfolioStore);
    store.openTab('projects');
    TestBed.runInInjectionContext(() =>
      focusOnArrival(
        'details',
        () => true,
        () => target,
      ),
    );
    TestBed.tick();
  });

  afterEach(() => {
    vi.useRealTimers();
    target.remove();
    other.remove();
  });

  const openDetails = (): void => {
    store.openProject(2);
    TestBed.tick();
  };

  it('waits as long as the page needs to appear', () => {
    openDetails();
    vi.advanceTimersByTime(5000);
    expect(document.activeElement).toBe(document.body);
    target.disabled = false;
    vi.advanceTimersByTime(60);
    expect(document.activeElement).toBe(target);
  });

  it('does not take the focus back later', () => {
    target.disabled = false;
    openDetails();
    vi.advanceTimersByTime(60);
    other.focus();
    vi.advanceTimersByTime(1000);
    expect(document.activeElement).toBe(other);
  });

  it('leaves a visitor alone who has moved on', () => {
    openDetails();
    vi.advanceTimersByTime(60);
    other.focus();
    target.disabled = false;
    vi.advanceTimersByTime(1000);
    expect(document.activeElement).toBe(other);
  });

  it('stops when the page closes again', () => {
    openDetails();
    store.closeProject();
    TestBed.tick();
    target.disabled = false;
    vi.advanceTimersByTime(1000);
    expect(document.activeElement).toBe(document.body);
  });
});
