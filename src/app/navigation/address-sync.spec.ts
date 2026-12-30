import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../app.routes';
import { PROJECTS } from '../data/projects';
import { PortfolioStore } from '../state/portfolio-store';
import { AddressSync } from './address-sync';
import { addressOf, destinationAt } from './addresses';

describe('addresses', () => {
  it('gives every project an address of its own that leads back to it', () => {
    const addresses = PROJECTS.map((_, index) => addressOf('details', index));
    expect(new Set(addresses).size).toBe(PROJECTS.length);
    addresses.forEach((address, index) => {
      expect(destinationAt(address)).toMatchObject({ page: 'details', projectIndex: index });
    });
  });

  it('ignores queries, fragments and a slash at the end', () => {
    expect(destinationAt('/skills/?from=mail#top').page).toBe('skills');
  });

  it('shows the homepage for unknown addresses', () => {
    expect(destinationAt('/projects/unknown').page).toBe('home');
  });
});

describe('AddressSync', () => {
  let store: PortfolioStore;
  let location: Location;

  const settle = async (): Promise<void> => {
    await TestBed.inject(ApplicationRef).whenStable();
    // Back and Forward reach the router one task later.
    await new Promise((resolve) => setTimeout(resolve, 20));
    await TestBed.inject(ApplicationRef).whenStable();
  };

  const arriveAt = async (address: string): Promise<void> => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
    location = TestBed.inject(Location);
    location.go(address);
    store = TestBed.inject(PortfolioStore);
    TestBed.inject(AddressSync);
    TestBed.inject(Router).initialNavigation();
  };

  it('shows the page of the address before the router is ready', async () => {
    await arriveAt('/projects/driver-management');
    expect(store.page()).toBe('details');
    expect(store.projectIndex()).toBe(4);
    await settle();
    expect(location.path()).toBe('/projects/driver-management');
    expect(TestBed.inject(Title).getTitle()).toBe('Driver management, Rakesh Shibu');
  });

  it('writes the address and title of the page', async () => {
    await arriveAt('/');
    await settle();
    expect(TestBed.inject(Title).getTitle()).toBe('Rakesh Shibu, full stack developer');
    store.openTab('skills');
    await settle();
    expect(location.path()).toBe('/skills');
    expect(TestBed.inject(Title).getTitle()).toBe('Skills, Rakesh Shibu');
  });

  it('goes back to the project that was open, however many were read', async () => {
    await arriveAt('/projects');
    await settle();
    store.openProject(2);
    await settle();
    store.step(1);
    await settle();
    expect(location.path()).toBe('/projects/client-management');

    location.back();
    await settle();
    expect(location.path()).toBe('/projects');
    expect(store.page()).toBe('projects');
    expect(store.focusedProject()).toBe(3);

    location.forward();
    await settle();
    expect(store.page()).toBe('details');
    expect(store.projectIndex()).toBe(3);
  });

  it('starts at the first item on Back from another tab', async () => {
    await arriveAt('/projects');
    await settle();
    store.showProject(6);
    store.openTab('contact');
    await settle();
    location.back();
    await settle();
    expect(store.page()).toBe('projects');
    expect(store.focusedProject()).toBe(0);
  });

  it('sends unknown addresses home', async () => {
    await arriveAt('/projects/unknown');
    await settle();
    expect(store.page()).toBe('home');
    expect(location.path()).toBe('/');
  });
});
