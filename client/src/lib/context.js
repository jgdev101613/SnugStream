/**
 * App-wide React context (user, media list, My List/resume state, preferences). Provided in App.jsx; read with useC().
 */
import { createContext, useContext } from 'react';

export const C=createContext(),useC=()=>useContext(C);
