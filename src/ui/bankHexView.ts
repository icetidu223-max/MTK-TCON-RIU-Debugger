import { computeMt9219PhysAddr, formatHex, formatRiuBankHex } from '../core/riuCodec';
import type { DebuggerStore } from '../state/store';

export function renderBankHexView(
  container: HTMLElement,
  store: DebuggerStore,
): void {
  const st = store.getState();
  const wb = st.workbook;
  const dumps = store.session.getBankDumps();
  const isMt9219 = st.riuProtocol === 'mt9219-sysfs-devmem';

  const selectedBank20 = st.rawBank20;
  const words = dumps.get(selectedBank20) ?? null;
  const selOff = st.rawWordOffset & 0x7f;
  const curWord = words ? words[selOff] : null;
  const bankEntry = wb.banks.find((b) => b.riuBank20 === selectedBank20);
  const physAddrHex = isMt9219
    ? formatHex(computeMt9219PhysAddr(selectedBank20, selOff, st.mt9219Config.riuPhysBase), 8)
    : '';

  // Find any Excel registers mapped to the currently selected (bank20, offset)
  const mappedRegs: string[] = [];
  for (const sheet of wb.sheets) {
    for (const item of sheet.items) {
      for (const seg of item.segments) {
        if (seg.riuBank20 === selectedBank20 && seg.offset === selOff) {
          const bits = seg.msb === seg.lsb ? `[${seg.lsb}]` : `[${seg.msb}:${seg.lsb}]`;
          mappedRegs.push(`${sheet.name}/${item.group}/${item.name} ${bits}`);
        }
      }
    }
  }

  container.innerHTML = `
    <div class="bankHexLayout">
      <aside class="bankSidebar">
        <div class="sidebarHeader">
          <span>All Banks (${wb.banks.length})</span>
        </div>
        <div class="bankCustomRow">
          <input type="text" id="rawBankCustomInput" class="modalCodeInput" value="${formatRiuBankHex(selectedBank20)}" placeholder="${isMt9219 ? '0x2446 / 0xA3A0' : '0x12446 / 0x111E'}" title="Enter any RIU bank address (5-digit hex for MT9603, 4-digit hex for MT9219/MT9216)" />
          <button type="button" class="btn btnTiny btnPrimary" id="btnRawBankGo">Go</button>
        </div>
        <div class="bankList" id="rawBankList"></div>
      </aside>

      <section class="bankMatrixPane">
        <div class="paramHeader">
          <div class="paramHeaderLeft">
            <strong>${bankEntry ? `${escapeHtml(bankEntry.name)} (${formatHex(bankEntry.bank16, 4)}) → ` : ''}${formatRiuBankHex(selectedBank20)}</strong>
            <span class="paramCountPill">${words ? '128 Words Cached' : 'Unread (click Dump Bank)'}</span>
          </div>
          <div class="paramHeaderRight">
            <button type="button" class="btn btnPrimary btnTiny" id="btnRawDumpBank" ${st.connected ? '' : 'disabled'}>Dump Bank</button>
            <button type="button" class="btn btnTiny" id="btnRawWordRead" ${st.connected ? '' : 'disabled'}>${isMt9219 ? `${st.mt9219Config.writeBackend} R` : 'WordR'} 0x${selOff.toString(16).padStart(2, '0').toUpperCase()}</button>
          </div>
        </div>

        <div class="hexMatrixWrap">
          <table class="hexMatrixTable">
            <thead>
              <tr>
                <th>Byte/Word</th>
                <th>+0</th><th>+1</th><th>+2</th><th>+3</th>
                <th>+4</th><th>+5</th><th>+6</th><th>+7</th>
              </tr>
            </thead>
            <tbody id="hexMatrixBody"></tbody>
          </table>
        </div>

        <div class="wordBitEditor">
          <div class="wordEditorTop">
            <div class="wordEditorTitle">
              <code>${formatRiuBankHex(selectedBank20)}[${formatHex(selOff, 2)}]${isMt9219 ? ` · Phys ${physAddrHex}` : ''}</code>
              <span class="wordCurrentVal">${curWord !== null ? `Current: ${formatHex(curWord, 4)} (DEC ${curWord})` : 'Not read yet (write directly or click Dump Bank)'}</span>
            </div>
            <div class="wordEditorInputs">
              <label>Value <input type="text" id="rawEditVal" class="modalCodeInput" value="${curWord !== null ? formatHex(curWord, 4) : '0x0000'}" /></label>
              <label>Mask <input type="text" id="rawEditMask" class="modalCodeInput" value="0xFFFF" /></label>
              <button type="button" class="btn btnAccent btnTiny" id="btnRawWordWrite" ${st.connected ? '' : 'disabled'}>${isMt9219 ? `${st.mt9219Config.writeBackend} Write` : 'WordW Write'}</button>
            </div>
          </div>

          <div class="bitToggleGrid" id="bitToggleGrid"></div>

          <div class="wordMappedRefs">
            ${
              mappedRegs.length > 0
                ? `<span>Mapped Excel Fields:</span>` +
                  mappedRegs
                    .slice(0, 6)
                    .map((r) => `<span class="pill pillSheet">${escapeHtml(r)}</span>`)
                    .join(' ') +
                  (mappedRegs.length > 6 ? `<span class="metaBadge">+${mappedRegs.length - 6}</span>` : '')
                : '<span class="metaBadge">No directly mapped fields in current workbook for this word (direct hardware R/W still supported)</span>'
            }
          </div>
        </div>
      </section>
    </div>
  `;

  // Populate Bank list
  const bankListEl = container.querySelector<HTMLElement>('#rawBankList')!;
  for (const b of wb.banks) {
    const hasDump = dumps.has(b.riuBank20);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'groupItem' + (b.riuBank20 === selectedBank20 ? ' active' : '');
    btn.innerHTML = `
      <span class="groupName">${escapeHtml(b.name)}</span>
      <span class="groupBadges">
        <span class="gCount">${formatRiuBankHex(b.riuBank20)}</span>
        ${hasDump ? '<span class="gBadgeSynced" title="Dump cached">●</span>' : ''}
      </span>
    `;
    btn.addEventListener('click', () => store.setRawBank(b.riuBank20));
    bankListEl.appendChild(btn);
  }

  // Custom bank input
  const customInput = container.querySelector<HTMLInputElement>('#rawBankCustomInput')!;
  const commitCustomBank = (): void => {
    const raw = customInput.value.trim();
    const num = /^0x[0-9a-f]+$/i.test(raw)
      ? Number.parseInt(raw.slice(2), 16)
      : Number.parseInt(raw, 16);
    if (Number.isFinite(num) && num >= 0) {
      store.setRawBank(num);
    }
  };
  container.querySelector('#btnRawBankGo')?.addEventListener('click', commitCustomBank);
  customInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commitCustomBank();
  });

  // Dump & WordR buttons
  container.querySelector('#btnRawDumpBank')?.addEventListener('click', () => {
    void store.dumpRawBank(selectedBank20);
  });
  container.querySelector('#btnRawWordRead')?.addEventListener('click', () => {
    void store.readRawBankWord(selectedBank20, selOff);
  });

  // Build 16x8 hex matrix
  const tbody = container.querySelector<HTMLElement>('#hexMatrixBody')!;
  for (let row = 0; row < 16; row += 1) {
    const tr = document.createElement('tr');
    const wordBase = row * 8;
    const byteBase = wordBase * 2;
    const th = document.createElement('th');
    th.textContent = `h${byteBase.toString(16).padStart(2, '0')}/${wordBase.toString(16).padStart(2, '0')}`;
    tr.appendChild(th);

    for (let col = 0; col < 8; col += 1) {
      const off = wordBase + col;
      const td = document.createElement('td');
      const val = words ? words[off] : null;
      td.className = 'hexCell' + (off === selOff ? ' selected' : '') + (val && val !== 0 ? ' nonZero' : '');
      td.textContent = val !== null ? val.toString(16).padStart(4, '0').toUpperCase() : '----';
      td.title = `Word Offset ${formatHex(off, 2)} (Byte ${formatHex(off * 2, 2)})`;
      td.addEventListener('click', () => store.setRawWordOffset(off));
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }

  // Interactive 16-bit bit toggle grid (bit15 -> bit0)
  const valInput = container.querySelector<HTMLInputElement>('#rawEditVal')!;
  const maskInput = container.querySelector<HTMLInputElement>('#rawEditMask')!;
  const bitGrid = container.querySelector<HTMLElement>('#bitToggleGrid')!;
  let draftVal = curWord ?? 0;

  const renderBits = (): void => {
    bitGrid.innerHTML = '';
    for (let b = 15; b >= 0; b -= 1) {
      const bitOn = ((draftVal >>> b) & 1) === 1;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'bitCell' + (bitOn ? ' bitOn' : '');
      cell.innerHTML = `<span class="bitIdx">${b}</span><span class="bitVal">${bitOn ? '1' : '0'}</span>`;
      cell.title = `Click to toggle Bit ${b} (click "WordW Write" to commit to hardware)`;
      cell.addEventListener('click', () => {
        draftVal = (draftVal ^ (1 << b)) & 0xffff;
        valInput.value = formatHex(draftVal, 4);
        renderBits();
      });
      bitGrid.appendChild(cell);
    }
  };
  renderBits();

  valInput.addEventListener('input', () => {
    const raw = valInput.value.trim();
    const parsed = /^0x[0-9a-f]+$/i.test(raw)
      ? Number.parseInt(raw.slice(2), 16)
      : Number.parseInt(raw, 10);
    if (Number.isFinite(parsed)) {
      draftVal = parsed & 0xffff;
      renderBits();
    }
  });

  container.querySelector('#btnRawWordWrite')?.addEventListener('click', () => {
    const parseHexOrDec = (s: string, fallback: number): number => {
      const t = s.trim();
      const v = /^0x[0-9a-f]+$/i.test(t) ? Number.parseInt(t.slice(2), 16) : Number.parseInt(t, 10);
      return Number.isFinite(v) ? v & 0xffff : fallback;
    };
    const v = parseHexOrDec(valInput.value, draftVal);
    const m = parseHexOrDec(maskInput.value, 0xffff);
    void store.writeRawBankWord(selectedBank20, selOff, v, m);
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
