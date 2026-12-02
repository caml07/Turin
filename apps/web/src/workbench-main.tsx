import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/kode-mono';
import './styles.css';
import './workbench.css';
import { Workbench } from './Workbench';

createRoot(document.getElementById('root')!).render(<StrictMode><Workbench /></StrictMode>);
