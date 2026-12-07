import {Component} from 'react';import {createRoot} from 'react-dom/client';
import '@fontsource/poppins/400.css';import '@fontsource/poppins/500.css';import '@fontsource/poppins/600.css';import '@fontsource/poppins/700.css';import '@fontsource/poppins/800.css';
import App from './App.jsx';import './index.css';
class EB extends Component{state={e:null};static getDerivedStateFromError(e){return{e}}render(){return this.state.e?<pre className="p-8 text-red-400 whitespace-pre-wrap">Something broke: {String(this.state.e.stack||this.state.e)}</pre>:this.props.children}}
createRoot(document.getElementById('root')).render(<EB><App/></EB>);
if('serviceWorker'in navigator&&import.meta.env.PROD)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
