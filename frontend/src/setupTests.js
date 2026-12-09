import { TextEncoder, TextDecoder } from 'util';
import '@testing-library/jest-dom';

// jsdom (CRA's Jest 27) lacks these; react-router 7 needs them at import time.
Object.assign(global, { TextEncoder, TextDecoder });
