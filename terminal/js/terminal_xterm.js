import {xterm} from './nassh_deps.rollup.js';

const Terminal = xterm.Terminal;
const SearchAddon = xterm.SearchAddon;
const FitAddon = xterm.FitAddon;

const TERMINAL_OPTIONS = {
  scrollback: 10000,
  screenReaderMode: true,
};

export class XtermTerminal {
  constructor() {
    this.id = XtermTerminal.randomId();
  }

  async open(element) {
    document.body.onunload = this.closeTerminalProcess;
    this.id = await XtermTerminal.openTerminalProcess(this.id);
    chrome.terminalPrivate.onProcessOutput.addListener(this.onProcessOutput);

    this.term = new Terminal(TERMINAL_OPTIONS);

    // Addons 
    this.addons = {
      fitAddon: new FitAddon(),
      //webLinksAddon: new WebLinksAddon.WebLinksAddon(),
      searchAddon: new SearchAddon(),
    }
    for (let addon of Object.values(this.addons)) {
      this.term.loadAddon(addon);
    }

    this.term.onData(this.onData);
    this.term.onResize(({cols, rows}) => {
      chrome.terminalPrivate.onTerminalResize(this.id, cols, rows, success => {
        if (!success) {
          console.warn('unable to resize');
        }
      })
    });
    this.term.open(element);
    this.addons.fitAddon.fit();

    window.onresize = this.onWindowResize;
  }

  onWindowResize = () => {
    // TODO: maybe add debounce logic
    this.addons.fitAddon.fit();
  }

  closeTerminalProcess = () => {
    console.log("closing terminal process ", this.id);
    chrome.terminalPrivate.closeTerminalProcess(this.id);
  }

  onProcessOutput = (id, type, text) => {
    if (id !== this.id) {
      console.warn("unmatched id");
    } else if (type === 'exit') {
      console.error("exit");
    }
    //console.log("receive output: ", id, type, text);
    this.term.write(text);
  }

  onData = (data) => {
    //console.log("data:", data);
    chrome.terminalPrivate.sendInput(this.id, data);
  }

  static randomId() {
    return Math.random().toString().substring(2);
  }

  static openTerminalProcess(id) {
    return new Promise((resolve, reject) => {
      chrome.terminalPrivate.openTerminalProcess('vmshell', [`--startup_id=${id}`], newId => {
        if (newId === undefined) {
          console.error("cannot open terminal process");
          reject()
        } else {
          resolve(newId);
        }
      });
    });
  }

};
