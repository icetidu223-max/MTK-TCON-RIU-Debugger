import * as Neutralino from '@neutralinojs/lib';
import { DebuggerStore } from './state/store';
import { isNeutralinoDesktop } from './uart/neutralinoTransport';
import { mountAppShell } from './ui/appShell';
import './styles.css';

if (isNeutralinoDesktop()) {
  try {
    Neutralino.init();
  } catch {
    // Non-fatal in pure browser mode
  }
}

const appRoot = document.getElementById('app');
if (!appRoot) {
  throw new Error('Missing #app root container');
}

const store = new DebuggerStore();
mountAppShell(appRoot, store);
