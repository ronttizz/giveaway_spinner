import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { pwa } from './lib/stores/pwa.svelte';
import { session } from './lib/stores/session.svelte';

// Load the saved list before showing anything, so the user never sees an
// empty list flash by when their names are actually safe on the device.
session.init().then(() => {
  mount(App, { target: document.getElementById('app')! });
  pwa.init(); // offline support + update checks
});
