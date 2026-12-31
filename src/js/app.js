/**
 * HRMS Enterprise Main Application Entry Point
 * PT LVD Induction Indonesia
 */
import '../css/main.css';
import { store } from './store.js';
import { initRouter } from './router.js';

document.addEventListener('DOMContentLoaded', async () => {
  await store.ready;
  console.log('🏢 HRMS Enterprise — PT LVD Induction Indonesia initialized.');
  initRouter();
});
