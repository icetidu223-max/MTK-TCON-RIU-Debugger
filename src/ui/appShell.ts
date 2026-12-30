import {
  BUILTIN_SOC_PRESETS,
  type BuiltinSocPresetId,
} from '../core/demoWorkbook';
import {
  formatHex,
  formatRiuBankHex,
  formatRiuWriteCommand,
} from '../core/riuCodec';
import type { DebuggerStore } from '../state/store';
import type { TransportKind } from '../uart/types';
import { renderBankHexView } from './bankHexView';
import { renderActiveModal } from './modals';
import { createParamRowElement } from './paramControls';

const BAUD_RATES = [9600, 57600, 115200, 230400, 460800, 921600];

export function mountAppShell(root: HTMLElement, store: DebuggerStore): void {
  root.innerHTML = `
    <div class="appLayout">
      <header class="topBar">
        <div class="barRow barRowFile">
          <div class="brandCluster">
            <span class="brandTitle">TCON RIU Debugger</span>
            <span class="fileBadge" id="fileBadge"></span>
            <span class="metaBadge" id="metaBadge"></span>
          </div>
          <div class="actionCluster">
            <input type="file" id="fileInput" accept=".xls,.xlsx,.xlsm" hidden />
            <select class="selectCompact presetSelect" id="presetSelect" title="Switch built-in SoC eye-diagram / SSC / TCON preset without loading an .xls file"></select>
            <button type="button" class="btn btnPrimary" id="btnOpenFile">Open Excel</button>
            <button type="button" class="btn" id="btnSaveFile">Lossless Save</button>
            <button type="button" class="btn" id="btnScript">Generate Script</button>
            <button type="button" class="btn" id="btnBanks">Bank Map</button>
            <span class="barDivider"></span>
            <select class="selectCompact" id="ifaceFilter" title="Filter by Interface column"></select>
            <label class="checkPill" title="Show low-level registers with Attribute hidden / ignore / r_private">
              <input type="checkbox" id="chkShowHidden" />
              <span>Hidden</span>
            </label>
            <label class="checkPill" title="Show only modified items or items differing from hardware">
              <input type="checkbox" id="chkOnlyDiff" />
              <span>Diffs Only</span>
            </label>
            <div class="searchBox">
              <input type="search" id="searchInput" placeholder="Search Name / Group / Bank / Addr..." />
              <label class="searchScopeToggle" title="Search across all worksheets">
                <input type="checkbox" id="chkSearchAll" />
                <span>All</span>
              </label>
            </div>
          </div>
        </div>

        <div class="barRow barRowUart">
          <div class="uartCluster">
            <span class="ledDot" id="uartLed"></span>
            <select class="selectCompact" id="transportSelect" title="Serial transport backend"></select>
            <select class="selectCompact portSelect" id="portSelect" title="COM serial port list"></select>
            <button type="button" class="btn btnIcon" id="btnRefreshPorts" title="Refresh COM port list">↻</button>
            <select class="selectCompact baudSelect" id="baudSelect" title="Baud rate"></select>
            <button type="button" class="btn btnConnect" id="btnConnect">Connect</button>
            <button type="button" class="btn" id="btnProbe" title="Probe board shell, /proc/utopia_mdb/riuinfo, or MT9219 sysfs panel_reg_dump + /proc/clkdbg (auto-loads clk_dbg.ko)">Probe</button>
            <span class="connStatusText" id="connStatusText"></span>
          </div>

          <div class="hwActionsCluster">
            <label class="checkPill" title="Automatically write changes to the board over UART when editing controls">
              <input type="checkbox" id="chkAutoWrite" />
              <span>Live Write</span>
            </label>
            <label class="checkPill" title="Automatically perform atomic VSync shadow latch when editing GPO registers">
              <input type="checkbox" id="chkAutoGpo" />
              <span>GPO Auto-Latch</span>
            </label>
            <span class="barDivider"></span>
            <button type="button" class="btn" id="btnReadGroup" title="Read hardware values for current group (direct & indirect)">Read Group</button>
            <button type="button" class="btn" id="btnReadSheet" title="Batch dump all banks in current worksheet">Read Sheet</button>
            <button type="button" class="btn" id="btnReadAll" title="Dump all unique banks across the entire workbook">Read All</button>
            <button type="button" class="btn" id="btnWriteGroup" title="Write all writable registers in current group (honors Delay in Power_Sequence)">Write Group</button>
            <button type="button" class="btn btnAccent" id="btnWriteModified" title="Atomically write all locally modified registers to the board">Write Modified</button>
            <button type="button" class="btn" id="btnSyncBoard" title="Copy readback hardware values into edit values for lossless Excel export">HW → Edit</button>
          </div>
        </div>
      </header>

      <nav class="sheetTabsBar" id="sheetTabsBar"></nav>

      <main class="workbenchSplit" id="workbenchSplit">
        <aside class="groupSidebar" id="groupSidebar">
          <div class="sidebarHeader">
            <span>Groups</span>
            <span class="sidebarCount" id="groupCountLabel"></span>
          </div>
          <div class="groupList" id="groupList"></div>
        </aside>
        <div class="sidebarResizer" id="sidebarResizer" title="Drag horizontally to resize group sidebar"></div>

        <section class="paramPane" id="paramPane">
          <div class="paramHeader" id="paramHeader"></div>
          <div class="paramGrid" id="paramGrid"></div>
          <footer class="detailFooter" id="detailFooter"></footer>
        </section>

        <section class="rawBankHost hidden" id="rawBankHost"></section>
      </main>

      <div class="consoleResizer" id="consoleResizer" title="Drag vertically to resize UART console">
        <span class="resizerGrip"></span>
      </div>

      <section class="consoleDrawer" id="consoleDrawer">
        <div class="consoleHeader">
          <div class="consoleTitleGroup">
            <button type="button" class="btn btnTiny" id="btnToggleConsole">▾ UART Console & RIU Log</button>
            <div class="consoleSizePresets">
              <button type="button" class="btn btnTiny" id="btnConsoleSm" title="Compact height (130px)">S</button>
              <button type="button" class="btn btnTiny" id="btnConsoleMd" title="Default height (220px)">M</button>
              <button type="button" class="btn btnTiny" id="btnConsoleLg" title="Expanded height">L</button>
            </div>
            <span class="busyPill hidden" id="busyPill"></span>
          </div>
          <div class="consoleQuickBtns">
            <button type="button" class="btn btnTiny" id="btnCtrlCFlood" title="Continuously send Ctrl+C (0x03) during boot until an interactive console prompt appears">Hold Ctrl+C</button>
            <button type="button" class="btn btnTiny" id="btnCtrlCOnce" title="Send single Ctrl+C (0x03)">Ctrl+C</button>
            <button type="button" class="btn btnTiny" id="btnQuickSu" title="Send su to switch to root shell">su</button>
            <button type="button" class="btn btnTiny" id="btnQuickNoreset">noreset</button>
            <button type="button" class="btn btnTiny" id="btnQuickPnl" title="Print live LPLL / SSC / HTotal / VTotal / Swing summary">cat pnl</button>
            <button type="button" class="btn btnTiny" id="btnQuickDmesg">dmesg | tail -n 30</button>
            <button type="button" class="btn btnTiny" id="btnClearLogs">Clear Log</button>
          </div>
        </div>
        <div class="consoleBody" id="consoleBody">
          <div class="consoleOutput" id="consoleOutput"></div>
          <form class="consoleInputRow" id="consoleInputForm">
            <span class="consolePrompt">uart #</span>
            <input type="text" id="consoleInput" placeholder="Enter any board shell command (e.g. echo Dump,0x12446 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25) and press Enter..." autocomplete="off" />
            <button type="submit" class="btn btnTiny btnPrimary">Send</button>
          </form>
        </div>
      </section>

      <div class="modalHost hidden" id="modalHost"></div>
      <div class="toastHost" id="toastHost"></div>
      <div class="dropOverlay hidden" id="dropOverlay">Drop TCON Excel workbook (.xls / .xlsx / .xlsm) to import</div>
    </div>
  `;

  const el = {
    fileBadge: root.querySelector<HTMLElement>('#fileBadge')!,
    metaBadge: root.querySelector<HTMLElement>('#metaBadge')!,
    presetSelect: root.querySelector<HTMLSelectElement>('#presetSelect')!,
    fileInput: root.querySelector<HTMLInputElement>('#fileInput')!,
    btnOpenFile: root.querySelector<HTMLButtonElement>('#btnOpenFile')!,
    btnSaveFile: root.querySelector<HTMLButtonElement>('#btnSaveFile')!,
    btnScript: root.querySelector<HTMLButtonElement>('#btnScript')!,
    btnBanks: root.querySelector<HTMLButtonElement>('#btnBanks')!,
    ifaceFilter: root.querySelector<HTMLSelectElement>('#ifaceFilter')!,
    chkShowHidden: root.querySelector<HTMLInputElement>('#chkShowHidden')!,
    chkOnlyDiff: root.querySelector<HTMLInputElement>('#chkOnlyDiff')!,
    searchInput: root.querySelector<HTMLInputElement>('#searchInput')!,
    chkSearchAll: root.querySelector<HTMLInputElement>('#chkSearchAll')!,

    uartLed: root.querySelector<HTMLElement>('#uartLed')!,
    transportSelect: root.querySelector<HTMLSelectElement>('#transportSelect')!,
    portSelect: root.querySelector<HTMLSelectElement>('#portSelect')!,
    btnRefreshPorts: root.querySelector<HTMLButtonElement>('#btnRefreshPorts')!,
    baudSelect: root.querySelector<HTMLSelectElement>('#baudSelect')!,
    btnConnect: root.querySelector<HTMLButtonElement>('#btnConnect')!,
    btnProbe: root.querySelector<HTMLButtonElement>('#btnProbe')!,
    connStatusText: root.querySelector<HTMLElement>('#connStatusText')!,
    chkAutoWrite: root.querySelector<HTMLInputElement>('#chkAutoWrite')!,
    chkAutoGpo: root.querySelector<HTMLInputElement>('#chkAutoGpo')!,
    btnReadGroup: root.querySelector<HTMLButtonElement>('#btnReadGroup')!,
    btnReadSheet: root.querySelector<HTMLButtonElement>('#btnReadSheet')!,
    btnReadAll: root.querySelector<HTMLButtonElement>('#btnReadAll')!,
    btnWriteGroup: root.querySelector<HTMLButtonElement>('#btnWriteGroup')!,
    btnWriteModified: root.querySelector<HTMLButtonElement>('#btnWriteModified')!,
    btnSyncBoard: root.querySelector<HTMLButtonElement>('#btnSyncBoard')!,

    sheetTabsBar: root.querySelector<HTMLElement>('#sheetTabsBar')!,
    groupSidebar: root.querySelector<HTMLElement>('#groupSidebar')!,
    sidebarResizer: root.querySelector<HTMLElement>('#sidebarResizer')!,
    paramPane: root.querySelector<HTMLElement>('#paramPane')!,
    rawBankHost: root.querySelector<HTMLElement>('#rawBankHost')!,
    groupCountLabel: root.querySelector<HTMLElement>('#groupCountLabel')!,
    groupList: root.querySelector<HTMLElement>('#groupList')!,
    paramHeader: root.querySelector<HTMLElement>('#paramHeader')!,
    paramGrid: root.querySelector<HTMLElement>('#paramGrid')!,
    detailFooter: root.querySelector<HTMLElement>('#detailFooter')!,

    consoleResizer: root.querySelector<HTMLElement>('#consoleResizer')!,
    consoleDrawer: root.querySelector<HTMLElement>('#consoleDrawer')!,
    btnToggleConsole: root.querySelector<HTMLButtonElement>('#btnToggleConsole')!,
    btnConsoleSm: root.querySelector<HTMLButtonElement>('#btnConsoleSm')!,
    btnConsoleMd: root.querySelector<HTMLButtonElement>('#btnConsoleMd')!,
    btnConsoleLg: root.querySelector<HTMLButtonElement>('#btnConsoleLg')!,
    busyPill: root.querySelector<HTMLElement>('#busyPill')!,
    btnCtrlCFlood: root.querySelector<HTMLButtonElement>('#btnCtrlCFlood')!,
    btnCtrlCOnce: root.querySelector<HTMLButtonElement>('#btnCtrlCOnce')!,
    btnQuickSu: root.querySelector<HTMLButtonElement>('#btnQuickSu')!,
    btnQuickNoreset: root.querySelector<HTMLButtonElement>('#btnQuickNoreset')!,
    btnQuickPnl: root.querySelector<HTMLButtonElement>('#btnQuickPnl')!,
    btnQuickDmesg: root.querySelector<HTMLButtonElement>('#btnQuickDmesg')!,
    btnClearLogs: root.querySelector<HTMLButtonElement>('#btnClearLogs')!,
    consoleBody: root.querySelector<HTMLElement>('#consoleBody')!,
    consoleOutput: root.querySelector<HTMLElement>('#consoleOutput')!,
    consoleInputForm: root.querySelector<HTMLFormElement>('#consoleInputForm')!,
    consoleInput: root.querySelector<HTMLInputElement>('#consoleInput')!,

    modalHost: root.querySelector<HTMLElement>('#modalHost')!,
    toastHost: root.querySelector<HTMLElement>('#toastHost')!,
    dropOverlay: root.querySelector<HTMLElement>('#dropOverlay')!,
  };

  // Populate static preset & baud selects
  for (const p of BUILTIN_SOC_PRESETS) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `Preset: ${p.label}`;
    el.presetSelect.appendChild(opt);
  }
  const customPresetOpt = document.createElement('option');
  customPresetOpt.value = 'custom';
  customPresetOpt.textContent = 'Custom Excel Loaded';
  customPresetOpt.disabled = true;
  el.presetSelect.appendChild(customPresetOpt);

  el.presetSelect.addEventListener('change', () => {
    const val = el.presetSelect.value;
    if (val === 'mt9603' || val === 'mt9219' || val === 'mt9216') {
      store.loadPresetWorkbook(val as BuiltinSocPresetId);
    }
  });

  for (const b of BAUD_RATES) {
    const opt = document.createElement('option');
    opt.value = String(b);
    opt.textContent = `${b} bps`;
    el.baudSelect.appendChild(opt);
  }

  // Wire event handlers
  el.btnOpenFile.addEventListener('click', () => el.fileInput.click());
  el.fileInput.addEventListener('change', async () => {
    const f = el.fileInput.files?.[0];
    el.fileInput.value = '';
    if (!f) return;
    const buf = await f.arrayBuffer();
    await store.loadWorkbookFile(f.name, buf);
  });

  // Drag & drop workbook anywhere
  let dragDepth = 0;
  window.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragDepth += 1;
    el.dropOverlay.classList.remove('hidden');
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) el.dropOverlay.classList.add('hidden');
  });
  window.addEventListener('drop', async (e) => {
    e.preventDefault();
    dragDepth = 0;
    el.dropOverlay.classList.add('hidden');
    const f = e.dataTransfer?.files?.[0];
    if (!f) return;
    const buf = await f.arrayBuffer();
    await store.loadWorkbookFile(f.name, buf);
  });

  el.btnSaveFile.addEventListener('click', () => store.setModal('save'));
  el.btnScript.addEventListener('click', () => store.setModal('script'));
  el.btnBanks.addEventListener('click', () => store.setModal('banks'));

  el.ifaceFilter.addEventListener('change', () => store.setInterfaceFilter(el.ifaceFilter.value));
  el.chkShowHidden.addEventListener('change', () => store.setShowHidden(el.chkShowHidden.checked));
  el.chkOnlyDiff.addEventListener('change', () => store.setOnlyChangedOrDiff(el.chkOnlyDiff.checked));
  el.searchInput.addEventListener('input', () => store.setSearchQuery(el.searchInput.value));
  el.chkSearchAll.addEventListener('change', () => store.setSearchAllSheets(el.chkSearchAll.checked));

  el.transportSelect.addEventListener('change', () => {
    void store.setTransportKind(el.transportSelect.value as TransportKind);
  });
  el.portSelect.addEventListener('change', () => store.setSelectedPortId(el.portSelect.value));
  el.btnRefreshPorts.addEventListener('click', () => void store.refreshPorts());
  el.baudSelect.addEventListener('change', () =>
    store.setBaudRate(Number.parseInt(el.baudSelect.value, 10) || 115200),
  );
  el.btnConnect.addEventListener('click', () => {
    if (store.getState().connected) {
      void store.disconnectUart();
    } else {
      void store.connectUart();
    }
  });
  el.btnProbe.addEventListener('click', () => void store.probeBoard());
  el.chkAutoWrite.addEventListener('change', () => store.setAutoWriteOnEdit(el.chkAutoWrite.checked));
  el.chkAutoGpo.addEventListener('change', () => store.setAutoGpoCommit(el.chkAutoGpo.checked));

  el.btnReadGroup.addEventListener('click', () => void store.readActiveGroup());
  el.btnReadSheet.addEventListener('click', () => void store.readActiveSheet());
  el.btnReadAll.addEventListener('click', () => void store.readAllSheets());
  el.btnWriteGroup.addEventListener('click', () => void store.writeActiveGroup());
  el.btnWriteModified.addEventListener('click', () => void store.writeAllModifiedToBoard());
  el.btnSyncBoard.addEventListener('click', () => store.syncBoardToEdit('group'));

  el.btnToggleConsole.addEventListener('click', () =>
    store.setConsoleOpen(!store.getState().consoleOpen),
  );
  el.btnConsoleSm.addEventListener('click', () => store.setConsoleHeight(130));
  el.btnConsoleMd.addEventListener('click', () => store.setConsoleHeight(220));
  el.btnConsoleLg.addEventListener('click', () =>
    store.setConsoleHeight(Math.min(540, Math.round(window.innerHeight * 0.48))),
  );

  // Smooth vertical drag resize for Console Drawer
  el.consoleResizer.addEventListener('mousedown', (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = store.getState().consoleOpen ? store.getState().consoleHeight : 140;
    const maxH = Math.max(220, Math.round(window.innerHeight * 0.72));
    el.consoleResizer.classList.add('dragging');
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';

    const onMove = (ev: MouseEvent): void => {
      const nextH = Math.max(76, Math.min(maxH, startH + (startY - ev.clientY)));
      el.consoleDrawer.style.height = `${nextH}px`;
      el.consoleDrawer.classList.remove('collapsed');
    };
    const onUp = (ev: MouseEvent): void => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      el.consoleResizer.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      const finalH = Math.max(76, Math.min(maxH, startH + (startY - ev.clientY)));
      store.setConsoleHeight(finalH);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  });

  // Smooth horizontal drag resize for Left Group Sidebar
  el.sidebarResizer.addEventListener('mousedown', (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = store.getState().sidebarWidth;
    el.sidebarResizer.classList.add('dragging');
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';

    const onMove = (ev: MouseEvent): void => {
      const nextW = Math.max(160, Math.min(480, startW + (ev.clientX - startX)));
      el.groupSidebar.style.flexBasis = `${nextW}px`;
    };
    const onUp = (ev: MouseEvent): void => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      el.sidebarResizer.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      const finalW = Math.max(160, Math.min(480, startW + (ev.clientX - startX)));
      store.setSidebarWidth(finalW);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  });
  el.btnCtrlCFlood.addEventListener('click', () => store.toggleCtrlCFlood());
  el.btnCtrlCOnce.addEventListener('click', () => void store.sendSingleCtrlC());
  el.btnQuickSu.addEventListener('click', () => void store.sendManualShellLine('su'));
  el.btnQuickNoreset.addEventListener('click', () => void store.sendManualShellLine('noreset'));
  el.btnQuickPnl.addEventListener('click', () =>
    void store.sendStatusCommand(),
  );
  el.btnQuickDmesg.addEventListener('click', () =>
    void store.sendManualShellLine('dmesg | tail -n 30'),
  );
  el.btnClearLogs.addEventListener('click', () => store.clearLogs());
  el.consoleInput.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
      e.preventDefault();
      void store.sendSingleCtrlC();
    }
  });
  el.consoleInputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = el.consoleInput.value;
    el.consoleInput.value = '';
    void store.sendManualShellLine(val);
  });

  let lastLogCount = -1;
  let lastModal: string | null = null;

  const render = (): void => {
    const st = store.getState();
    const wb = st.workbook;
    const modCount = store.getModifiedItems().length;

    // Top row badges
    el.presetSelect.value = st.presetId;
    el.fileBadge.textContent = wb.fileName + (wb.wasEncrypted ? ' · RC4' : '');
    const isMt9219 = st.riuProtocol === 'mt9219-sysfs-devmem';
    const mtBackend = st.mt9219Config.writeBackend;
    const metaParts = [
      wb.meta.chipFamily || 'TCON',
      isMt9219
        ? `MT9219:sysfs+${mtBackend}`
        : wb.riuBankMode === '16bit'
          ? 'RIU:16-bit'
          : 'RIU:20-bit',
      wb.meta.panelInterface ? `IF:${wb.meta.panelInterface}` : '',
      `${wb.banks.length} Banks`,
      `${wb.itemsById.size} Regs`,
    ].filter(Boolean);
    el.metaBadge.textContent = metaParts.join(' · ');

    el.btnQuickPnl.textContent = isMt9219 ? 'cat tcon/mod' : 'cat pnl';
    el.btnQuickPnl.title = isMt9219
      ? 'Print MT9219 sysfs tcon_status, panel_mod_status, and tg_param'
      : 'Print live LPLL / SSC / HTotal / VTotal / Swing summary (/proc/utopia_mdb/pnl)';
    el.consoleInput.placeholder = isMt9219
      ? 'Enter any MT9219 shell command (e.g. echo "reg_read 0x1C488C14" > /proc/clkdbg && cat /proc/clkdbg or echo 0x2446 > .../panel_reg_dump; cat ...)...'
      : 'Enter any board shell command (e.g. echo Dump,0x12446 > /proc/utopia_mdb/riuinfo; dmesg | tail -n 25) and press Enter...';

    el.btnSaveFile.textContent = modCount > 0 ? `Lossless Save (${modCount})` : 'Lossless Save';
    el.btnSaveFile.classList.toggle('btnDirty', modCount > 0);
    el.btnWriteModified.textContent = modCount > 0 ? `Write Modified (${modCount})` : 'Write Modified';
    el.btnWriteModified.disabled = !st.connected || modCount === 0;

    // Interface dropdown
    const ifaceOptions = ['__ALL__', ...wb.interfaces];
    if (el.ifaceFilter.dataset.sig !== ifaceOptions.join('|')) {
      el.ifaceFilter.innerHTML = '';
      for (const optVal of ifaceOptions) {
        const opt = document.createElement('option');
        opt.value = optVal;
        opt.textContent = optVal === '__ALL__' ? 'Interface: All' : `Interface: ${optVal}`;
        el.ifaceFilter.appendChild(opt);
      }
      el.ifaceFilter.dataset.sig = ifaceOptions.join('|');
    }
    el.ifaceFilter.value = st.interfaceFilter;
    el.chkShowHidden.checked = st.showHidden;
    el.chkOnlyDiff.checked = st.onlyChangedOrDiff;
    el.chkSearchAll.checked = st.searchAllSheets;
    if (document.activeElement !== el.searchInput && el.searchInput.value !== st.searchQuery) {
      el.searchInput.value = st.searchQuery;
    }

    // UART controls
    const transports = store.getAvailableTransports();
    const tSig = transports.map((t) => `${t.kind}:${t.available}`).join('|');
    if (el.transportSelect.dataset.sig !== tSig) {
      el.transportSelect.innerHTML = '';
      for (const t of transports) {
        const opt = document.createElement('option');
        opt.value = t.kind;
        opt.textContent = t.available ? t.label : `${t.label} (Unavailable)`;
        opt.disabled = !t.available;
        el.transportSelect.appendChild(opt);
      }
      el.transportSelect.dataset.sig = tSig;
    }
    el.transportSelect.value = st.transportKind;
    el.transportSelect.disabled = st.connected;

    const pSig = st.ports.map((p) => `${p.id}=${p.label}`).join('|');
    if (el.portSelect.dataset.sig !== pSig) {
      el.portSelect.innerHTML = '';
      if (st.ports.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent =
          st.transportKind === 'web-serial'
            ? 'Click Connect to pick a serial port...'
            : 'No COM ports found (click ↻)';
        el.portSelect.appendChild(opt);
      } else {
        for (const p of st.ports) {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = p.label;
          el.portSelect.appendChild(opt);
        }
      }
      el.portSelect.dataset.sig = pSig;
    }
    el.portSelect.value = st.selectedPortId;
    el.portSelect.disabled = st.connected;
    el.btnRefreshPorts.disabled = st.connected;
    el.baudSelect.value = String(st.baudRate);
    el.baudSelect.disabled = st.connected;

    el.uartLed.className = 'ledDot ' + (st.connected ? 'ledOn' : 'ledOff');
    el.btnConnect.textContent = st.connected ? 'Disconnect' : 'Connect';
    el.btnConnect.classList.toggle('btnDanger', st.connected);
    el.btnConnect.classList.toggle('btnPrimary', !st.connected);
    el.btnProbe.disabled = !st.connected;
    el.btnReadGroup.disabled = !st.connected;
    el.btnReadSheet.disabled = !st.connected;
    el.btnReadAll.disabled = !st.connected;
    el.btnWriteGroup.disabled = !st.connected || st.activeSheet === '__RAW_BANK__';
    el.btnSyncBoard.disabled = !st.connected || st.activeSheet === '__RAW_BANK__';
    el.connStatusText.textContent = st.connected ? st.connectionLabel : 'Offline (editing & script export available)';

    el.chkAutoWrite.checked = st.autoWriteOnEdit;
    el.chkAutoGpo.checked = st.autoGpoCommit;

    // Sheet Tabs (+ built-in Raw Bank 128-word Hex Editor tab)
    el.sheetTabsBar.innerHTML = '';
    for (const sheet of wb.sheets) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sheetTab' + (sheet.name === st.activeSheet ? ' active' : '');
      const sMod = store.getSheetModifiedCount(sheet.name);
      btn.innerHTML = `<span>${escapeHtml(sheet.name)}</span><span class="tabCount">${sheet.items.length}</span>${sMod > 0 ? `<span class="tabDirtyDot" title="${sMod} modified">${sMod}</span>` : ''}`;
      btn.addEventListener('click', () => store.setActiveSheet(sheet.name));
      el.sheetTabsBar.appendChild(btn);
    }
    const rawBankTab = document.createElement('button');
    rawBankTab.type = 'button';
    rawBankTab.className = 'sheetTab sheetTabRaw' + (st.activeSheet === '__RAW_BANK__' ? ' active' : '');
    rawBankTab.innerHTML = `<span>Bank Hex</span><span class="tabCount">${wb.banks.length}</span>`;
    rawBankTab.title = 'Inspect and bit-edit all 128 16-bit registers of any RIU bank directly';
    rawBankTab.addEventListener('click', () => store.setActiveSheet('__RAW_BANK__'));
    el.sheetTabsBar.appendChild(rawBankTab);

    // Apply sidebar width & toggle Raw Bank view vs Excel Parameter view
    el.groupSidebar.style.flexBasis = `${st.sidebarWidth}px`;
    const isRawBank = st.activeSheet === '__RAW_BANK__';
    el.groupSidebar.classList.toggle('hidden', isRawBank);
    el.sidebarResizer.classList.toggle('hidden', isRawBank);
    el.paramPane.classList.toggle('hidden', isRawBank);
    el.rawBankHost.classList.toggle('hidden', !isRawBank);

    if (isRawBank) {
      renderBankHexView(el.rawBankHost, store);
    }

    // Group Sidebar
    const activeSheet = store.getActiveSheetObj();
    el.groupList.innerHTML = '';
    if (activeSheet) {
      el.groupCountLabel.textContent = `${activeSheet.groups.length}`;

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'groupItem' + (st.activeGroup === '__ALL__' ? ' active' : '');
      const allVisibleCount = activeSheet.items.filter((i) => store.matchesBaseFilter(i)).length;
      allBtn.innerHTML = `<span class="groupName">All Groups</span><span class="groupBadges"><span class="gCount">${allVisibleCount}</span></span>`;
      allBtn.addEventListener('click', () => store.setActiveGroup('__ALL__'));
      el.groupList.appendChild(allBtn);

      for (const grp of activeSheet.groups) {
        const visibleInGrp = grp.items.filter((i) => store.matchesBaseFilter(i));
        if (st.searchQuery.trim() && visibleInGrp.length === 0) continue;
        const grpMod = grp.items.filter((i) => store.isItemModified(i)).length;
        const grpDiff = grp.items.filter((i) => store.isItemBoardDiff(i)).length;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'groupItem' + (st.activeGroup === grp.name ? ' active' : '');
        btn.innerHTML = `
          <span class="groupName" title="${escapeHtml(grp.name)}">${escapeHtml(grp.name)}</span>
          <span class="groupBadges">
            ${grpMod > 0 ? `<span class="gBadgeMod" title="${grpMod} modified">${grpMod}</span>` : ''}
            ${grpDiff > 0 ? `<span class="gBadgeDiff" title="${grpDiff} differ from HW">${grpDiff}</span>` : ''}
            <span class="gCount">${visibleInGrp.length}</span>
          </span>
        `;
        btn.addEventListener('click', () => store.setActiveGroup(grp.name));
        el.groupList.appendChild(btn);
      }
    }

    // Parameter Grid Header & Rows
    const visibleItems = store.getVisibleItems();
    const banksInView = new Set<string>();
    const gposInView = new Set<number>();
    for (const item of visibleItems) {
      for (const seg of item.segments) {
        banksInView.add(`${seg.bankName}=${formatRiuBankHex(seg.riuBank20)}`);
      }
      if (item.gpoCommit) gposInView.add(item.gpoCommit.gpoIndex);
    }

    el.paramHeader.innerHTML = '';
    const hdrLeft = document.createElement('div');
    hdrLeft.className = 'paramHeaderLeft';
    const titleStr =
      st.searchQuery.trim() && st.searchAllSheets
        ? `All Sheets Search "${st.searchQuery.trim()}"`
        : `${st.activeSheet} / ${st.activeGroup === '__ALL__' ? 'All Groups' : st.activeGroup}`;
    hdrLeft.innerHTML = `<strong>${escapeHtml(titleStr)}</strong><span class="paramCountPill">${visibleItems.length} items</span>`;
    if (banksInView.size > 0) {
      const bankPills = document.createElement('span');
      bankPills.className = 'bankPillList';
      bankPills.textContent = [...banksInView].slice(0, 5).join(' · ') + (banksInView.size > 5 ? ` +${banksInView.size - 5}` : '');
      hdrLeft.appendChild(bankPills);
    }
    el.paramHeader.appendChild(hdrLeft);

    const hdrRight = document.createElement('div');
    hdrRight.className = 'paramHeaderRight';

    // One-click all-channel eye-diagram / P2P_CMD batch tuner when active group has 4+ CHx controls
    const batchChannels = store.getBatchTunableChannelItems();
    if (batchChannels.length >= 4) {
      const firstCh = batchChannels[0];
      const batchBox = document.createElement('div');
      batchBox.className = 'batchChannelBox';
      const batchInput = document.createElement('input');
      batchInput.type = 'text';
      batchInput.className = firstCh.displayFormat === 'hex' && firstCh.totalBits > 16 ? 'batchChInput batchChInputWide' : 'batchChInput';
      batchInput.value =
        firstCh.displayFormat === 'hex'
          ? formatHex(firstCh.currentValue ?? firstCh.min, Math.max(2, Math.ceil(firstCh.totalBits / 4)))
          : String(firstCh.currentValue ?? firstCh.min);
      batchInput.placeholder = `${firstCh.min}..${firstCh.max}`;
      batchInput.title = 'Set all channels in this group uniformly (decimal or 0x hex)';

      const parseBatchVal = (): number | null => {
        const raw = batchInput.value.trim();
        const v = /^0x[0-9a-f]+$/i.test(raw)
          ? Number.parseInt(raw.slice(2), 16)
          : Number.parseInt(raw, 10);
        return Number.isFinite(v) ? v : null;
      };

      if (batchChannels.length > 12) {
        const btnCh12 = document.createElement('button');
        btnCh12.type = 'button';
        btnCh12.className = 'btn btnTiny';
        btnCh12.textContent = 'Set CH0..11';
        btnCh12.title = 'Apply value to the first 12 channels (12-lane P2P) and write if Live Write is on';
        btnCh12.addEventListener('click', () => {
          const v = parseBatchVal();
          if (v !== null) void store.applyBatchChannelValue(v, 12);
        });
        batchBox.appendChild(batchInput);
        batchBox.appendChild(btnCh12);
      } else {
        batchBox.appendChild(batchInput);
      }

      const btnChAll = document.createElement('button');
      btnChAll.type = 'button';
      btnChAll.className = 'btn btnTiny btnPrimary';
      btnChAll.textContent = `Set All ${batchChannels.length}CH`;
      btnChAll.title = 'Apply value to all channels in this group and write if Live Write is on';
      btnChAll.addEventListener('click', () => {
        const v = parseBatchVal();
        if (v !== null) void store.applyBatchChannelValue(v);
      });
      batchBox.appendChild(btnChAll);
      hdrRight.appendChild(batchBox);
    }

    const hasP2pCmd = visibleItems.some((i) =>
      i.segments.some((s) => s.bank16 === 0x244c || s.bank16 === 0x244d),
    );
    if (hasP2pCmd) {
      const btnCmdLatch = document.createElement('button');
      btnCmdLatch.type = 'button';
      btnCmdLatch.className = 'btn btnTiny';
      btnCmdLatch.textContent = 'Latch CMD (0x7D[9])';
      btnCmdLatch.title = 'Pulse TCBK1 0x7D[9] 0→1 to latch double-buffered P2P CMD parameters';
      btnCmdLatch.disabled = !st.connected;
      btnCmdLatch.addEventListener('click', () => void store.triggerP2pCmdCommit());
      hdrRight.appendChild(btnCmdLatch);
    }

    const pageWritable = store.getActivePageWritableItems();
    const pageLabel = st.activeGroup === '__ALL__' ? st.activeSheet : st.activeGroup;
    const btnWritePage = document.createElement('button');
    btnWritePage.type = 'button';
    btnWritePage.className = 'btn btnTiny btnAccent';
    btnWritePage.textContent =
      st.activeGroup === '__ALL__'
        ? `Write Sheet → HW (${pageWritable.length})`
        : `Write Page → HW (${pageWritable.length})`;
    btnWritePage.title = `One-click replace HW with all ${pageWritable.length} writable registers in "${pageLabel}" (coalesced by RIU word${st.autoGpoCommit && gposInView.size > 0 ? ' + atomic GPO VSync latch' : ''})`;
    btnWritePage.disabled = !st.connected || pageWritable.length === 0;
    btnWritePage.addEventListener('click', () => void store.writeActivePageToHardware());
    hdrRight.appendChild(btnWritePage);

    if (gposInView.size > 0) {
      const btnLatch = document.createElement('button');
      btnLatch.type = 'button';
      btnLatch.className = 'btn btnTiny';
      btnLatch.textContent = 'Latch GPO Now';
      btnLatch.disabled = !st.connected;
      btnLatch.addEventListener('click', () => void store.triggerGpoCommitForActiveGroup());
      hdrRight.appendChild(btnLatch);
    }
    const btnRevertGrp = document.createElement('button');
    btnRevertGrp.type = 'button';
    btnRevertGrp.className = 'btn btnTiny';
    btnRevertGrp.textContent = 'Revert Group';
    btnRevertGrp.addEventListener('click', () => store.revertGroup(st.activeGroup));
    hdrRight.appendChild(btnRevertGrp);
    el.paramHeader.appendChild(hdrRight);

    // Render parameter rows
    const prevScroll = el.paramGrid.scrollTop;
    el.paramGrid.innerHTML = '';
    if (visibleItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'emptyState';
      empty.textContent = 'No registers match the current filters (try enabling "Hidden" or clearing the search box).';
      el.paramGrid.appendChild(empty);
    } else {
      const frag = document.createDocumentFragment();
      for (const item of visibleItems) {
        frag.appendChild(createParamRowElement(item, store, item.id === st.selectedItemId));
      }
      el.paramGrid.appendChild(frag);
    }
    el.paramGrid.scrollTop = prevScroll;

    // Detail Footer for selected item
    const sel = st.selectedItemId ? wb.itemsById.get(st.selectedItemId) : visibleItems[0];
    const fmtOpts = store.getRiuFormatOptions();
    if (sel) {
      const previewCmds =
        sel.addressable && sel.currentValue !== null
          ? store
              .resolveCommandsForItem(sel, sel.currentValue)
              .map((c) => formatRiuWriteCommand(c, fmtOpts))
              .join(' ; ')
          : sel.unresolvedReason || 'Not directly addressable';

      el.detailFooter.innerHTML = `
        <div class="detailTop">
          <span class="detailCellRef">${escapeHtml(sel.sheet)}!${escapeHtml(sel.valueCell)} (${escapeHtml(sel.valueColHeader)})</span>
          <span class="detailUiType">${escapeHtml(sel.uiTypeRaw || sel.uiType)} · Range: ${escapeHtml(sel.rangeRaw.replace(/\r?\n/g, ' | ').slice(0, 90) || `[${sel.min}, ${sel.max}]`)}</span>
          ${sel.description ? `<span class="detailDesc">${escapeHtml(sel.description.replace(/\r?\n/g, ' '))}</span>` : ''}
        </div>
        <div class="detailCmdLine"><code>${escapeHtml(previewCmds)}</code></div>
      `;
    } else {
      el.detailFooter.innerHTML = '<div class="detailTop">Select any register to inspect bitfield details and RIU command preview</div>';
    }

    // Console drawer (explicit height prevents flexbox auto-growth from crushing parameter pane!)
    el.consoleDrawer.classList.toggle('collapsed', !st.consoleOpen);
    el.consoleDrawer.style.height = st.consoleOpen ? `${st.consoleHeight}px` : '';
    el.consoleResizer.classList.toggle('hidden', !st.consoleOpen);
    el.btnToggleConsole.textContent = st.consoleOpen
      ? `▾ UART Console & RIU Log (${st.consoleLogs.length})`
      : `▸ UART Console & RIU Log (${st.consoleLogs.length})`;
    el.busyPill.textContent = st.busyLabel ?? '';
    el.busyPill.classList.toggle('hidden', !st.busyLabel);
    el.btnCtrlCFlood.disabled = !st.connected;
    el.btnCtrlCFlood.textContent = st.ctrlCSpamming ? '■ Stop Ctrl+C' : 'Hold Ctrl+C';
    el.btnCtrlCFlood.classList.toggle('btnDirty', st.ctrlCSpamming);
    el.btnCtrlCOnce.disabled = !st.connected;
    el.btnQuickSu.disabled = !st.connected;
    el.btnQuickNoreset.disabled = !st.connected;
    el.btnQuickPnl.disabled = !st.connected;
    el.btnQuickDmesg.disabled = !st.connected;

    if (lastLogCount !== st.consoleLogs.length) {
      lastLogCount = st.consoleLogs.length;
      const frag = document.createDocumentFragment();
      for (const entry of st.consoleLogs) {
        const line = document.createElement('div');
        line.className = `logLine log-${entry.direction}`;
        line.innerHTML = `<span class="logTs">${entry.timestamp}</span><span class="logDir">${entry.direction.toUpperCase()}</span><span class="logMsg">${escapeHtml(entry.text)}</span>`;
        frag.appendChild(line);
      }
      el.consoleOutput.innerHTML = '';
      el.consoleOutput.appendChild(frag);
      el.consoleOutput.scrollTop = el.consoleOutput.scrollHeight;
    }

    // Modal
    if (lastModal !== st.activeModal) {
      lastModal = st.activeModal;
      renderActiveModal(el.modalHost, store);
    }

    // Toast
    el.toastHost.innerHTML = '';
    if (st.toast) {
      const t = document.createElement('div');
      t.className = `toast toast-${st.toast.kind}`;
      t.textContent = st.toast.text;
      el.toastHost.appendChild(t);
    }
  };

  store.subscribe(render);
  render();
  void store.refreshPorts();
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
