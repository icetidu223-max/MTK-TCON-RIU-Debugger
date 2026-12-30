import {
  formatHex,
  formatRiuBankHex,
  formatRiuWriteCommand,
} from '../core/riuCodec';
import type { RegisterItem } from '../core/types';
import type { DebuggerStore } from '../state/store';

export function formatAddrSummary(item: RegisterItem): string {
  if (item.sscRole === 'fmodulation') {
    return 'SSC Formula LPLL 0x18[13:0] + 0x17';
  }
  if (item.sscRole === 'percentage') {
    return 'SSC Formula LPLL 0x17';
  }
  if (item.segments.length === 1) {
    const s = item.segments[0];
    const bits = s.msb === s.lsb ? `[${s.lsb}]` : `[${s.msb}:${s.lsb}]`;
    return `${s.bankName} ${formatHex(s.offset, 2)}${bits}`;
  }
  if (item.segments.length > 1) {
    const first = item.segments[0];
    return `${first.bankName} ${formatHex(first.offset, 2)} (+${item.segments.length - 1} segs, ${item.totalBits}b)`;
  }
  if (item.indirect) {
    const rd = item.indirect.writeSeg ?? item.indirect.readSeg;
    if (rd) {
      return `Indirect ${rd.bankName} ${formatHex(rd.offset, 2)}[${rd.msb}:${rd.lsb}]`;
    }
    return 'Formula / Indirect';
  }
  return item.addressRaw || '—';
}

export function formatBank20Badge(item: RegisterItem): string {
  if (item.segments.length > 0) {
    const banks = [...new Set(item.segments.map((s) => formatRiuBankHex(s.riuBank20)))];
    return banks.join(', ');
  }
  if (item.indirect?.writeSeg) {
    return formatRiuBankHex(item.indirect.writeSeg.riuBank20);
  }
  return '—';
}

export function formatValueLabel(item: RegisterItem, val: number | null): string {
  if (val === null) return '—';
  if (item.displayFormat === 'hex') {
    const digits = Math.max(2, Math.ceil(Math.max(1, item.totalBits) / 4));
    return formatHex(val, digits);
  }
  return String(val);
}

export function createParamRowElement(
  item: RegisterItem,
  store: DebuggerStore,
  isSelected: boolean,
): HTMLElement {
  const st = store.getState();
  const isModified = store.isItemModified(item);
  const isBoardDiff = store.isItemBoardDiff(item);
  const isHiddenAttr = store.isItemHiddenByAttr(item);

  const row = document.createElement('div');
  row.className = 'regRow';
  if (isSelected) row.classList.add('selected');
  if (isModified) row.classList.add('modified');
  if (isBoardDiff) row.classList.add('boardDiff');
  if (!item.addressable) row.classList.add('nonAddressable');
  row.dataset.itemId = item.id;

  row.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, select')) return;
    store.selectItem(item.id);
  });

  // Column 1: Identity & Bank Address
  const infoCol = document.createElement('div');
  infoCol.className = 'regInfo';

  const titleLine = document.createElement('div');
  titleLine.className = 'regTitleLine';

  const nameEl = document.createElement('span');
  nameEl.className = 'regName';
  nameEl.textContent = item.name;
  nameEl.title = item.description || item.name;
  titleLine.appendChild(nameEl);

  if (item.padName) {
    const padTag = document.createElement('span');
    padTag.className = 'pill pillPad';
    padTag.textContent = item.padName;
    titleLine.appendChild(padTag);
  }
  if (item.gpoCommit) {
    const gpoTag = document.createElement('span');
    gpoTag.className = 'pill pillGpo';
    gpoTag.textContent = `GPO${item.gpoCommit.gpoIndex}`;
    gpoTag.title = `Auto-latches ${formatRiuBankHex(item.gpoCommit.riuBank20)}[0x59].bit${item.gpoCommit.bit} on write`;
    titleLine.appendChild(gpoTag);
  }
  if (isHiddenAttr) {
    const attrTag = document.createElement('span');
    attrTag.className = 'pill pillAttr';
    attrTag.textContent = item.attribute;
    titleLine.appendChild(attrTag);
  }
  if (st.searchAllSheets && st.searchQuery.trim()) {
    const locTag = document.createElement('span');
    locTag.className = 'pill pillSheet';
    locTag.textContent = `${item.sheet}/${item.group}`;
    titleLine.appendChild(locTag);
  }
  infoCol.appendChild(titleLine);

  const metaLine = document.createElement('div');
  metaLine.className = 'regMetaLine';

  const addrCode = document.createElement('code');
  addrCode.className = 'regAddrCode';
  addrCode.textContent = formatAddrSummary(item);
  addrCode.title = `${item.bankRaw.replace(/\r?\n/g, ' | ')} → ${item.addressRaw.replace(/\r?\n/g, ' | ')}`;
  metaLine.appendChild(addrCode);

  const bank20Span = document.createElement('span');
  bank20Span.className = 'regBank20';
  bank20Span.textContent = formatBank20Badge(item);
  metaLine.appendChild(bank20Span);

  if (item.description) {
    const descSpan = document.createElement('span');
    descSpan.className = 'regDescSnippet';
    descSpan.textContent = item.description.replace(/\r?\n/g, ' ');
    descSpan.title = item.description;
    metaLine.appendChild(descSpan);
  }
  infoCol.appendChild(metaLine);
  row.appendChild(infoCol);

  // Column 2: Dynamic Control from Excel UI Type
  const ctrlCol = document.createElement('div');
  ctrlCol.className = 'regControl';
  ctrlCol.appendChild(buildControlWidget(item, store));
  row.appendChild(ctrlCol);

  // Column 3: Excel vs Board Status + Row Actions
  const statusCol = document.createElement('div');
  statusCol.className = 'regStatus';

  const valChips = document.createElement('div');
  valChips.className = 'valChips';

  const excelChip = document.createElement('span');
  excelChip.className = 'valChip chipExcel';
  excelChip.textContent = `XLS ${formatValueLabel(item, item.excelValue)}`;
  excelChip.title = `Excel source cell ${item.sheet}!${item.valueCell}`;
  valChips.appendChild(excelChip);

  const boardChip = document.createElement('span');
  boardChip.className = 'valChip';
  if (item.boardValue === null) {
    boardChip.classList.add('chipUnread');
    boardChip.textContent = 'HW —';
    boardChip.title = 'Not read from hardware yet';
  } else if (isBoardDiff) {
    boardChip.classList.add('chipDiff');
    boardChip.textContent = `HW ${formatValueLabel(item, item.boardValue)}`;
    boardChip.title = 'Hardware value differs from current edit value (click to adopt hardware value)';
    boardChip.style.cursor = 'pointer';
    boardChip.addEventListener('click', (e) => {
      e.stopPropagation();
      if (item.boardValue !== null) {
        void store.updateItemValue(item.id, item.boardValue, false);
      }
    });
  } else {
    boardChip.classList.add('chipSynced');
    boardChip.textContent = `HW ${formatValueLabel(item, item.boardValue)}`;
    boardChip.title = 'In sync with hardware';
  }
  valChips.appendChild(boardChip);
  statusCol.appendChild(valChips);

  const actions = document.createElement('div');
  actions.className = 'rowActions';

  const isMt9219 = st.riuProtocol === 'mt9219-sysfs-devmem';
  const mtBackendLabel =
    st.mt9219Config.writeBackend === 'clkdbg' ? 'MT9219 /proc/clkdbg' : 'MT9219 devmem';

  const btnRead = document.createElement('button');
  btnRead.type = 'button';
  btnRead.className = 'miniBtn';
  btnRead.textContent = 'R';
  btnRead.title = isMt9219
    ? `Read live hardware value via ${mtBackendLabel} (or panel_reg_dump fallback)`
    : 'Read live hardware value via WordR';
  btnRead.disabled = !st.connected || !item.addressable;
  btnRead.addEventListener('click', (e) => {
    e.stopPropagation();
    void store.readSingleItem(item.id);
  });
  actions.appendChild(btnRead);

  const btnWrite = document.createElement('button');
  btnWrite.type = 'button';
  btnWrite.className = 'miniBtn miniBtnAccent';
  btnWrite.textContent = 'W';
  btnWrite.title = isMt9219
    ? `Write value to hardware via ${mtBackendLabel} (with GPO auto-latch)`
    : 'Write value to hardware via WordW (with GPO auto-latch)';
  btnWrite.disabled = !st.connected || !item.addressable || item.currentValue === null;
  btnWrite.addEventListener('click', (e) => {
    e.stopPropagation();
    void store.writeSingleItem(item.id);
  });
  actions.appendChild(btnWrite);

  const btnCopy = document.createElement('button');
  btnCopy.type = 'button';
  btnCopy.className = 'miniBtn';
  btnCopy.textContent = '⌘';
  btnCopy.title = isMt9219
    ? `Copy ${mtBackendLabel} command(s) for this register`
    : 'Copy riuinfo command(s) for this register';
  btnCopy.disabled = !item.addressable || item.currentValue === null;
  btnCopy.addEventListener('click', (e) => {
    e.stopPropagation();
    const cmds = store.resolveCommandsForItem(item, item.currentValue ?? 0);
    const fmtOpts = store.getRiuFormatOptions();
    const text = cmds.map((c) => formatRiuWriteCommand(c, fmtOpts)).join('\n');
    void copyToClipboard(text).then(() => {
      store.showToast(
        'ok',
        `Copied ${cmds.length} ${isMt9219 ? mtBackendLabel : 'riuinfo'} command(s) for ${item.name}`,
      );
    });
  });
  actions.appendChild(btnCopy);

  const btnRevert = document.createElement('button');
  btnRevert.type = 'button';
  btnRevert.className = 'miniBtn';
  btnRevert.textContent = '↺';
  btnRevert.title = 'Revert to original Excel value';
  btnRevert.disabled = !isModified;
  btnRevert.addEventListener('click', (e) => {
    e.stopPropagation();
    void store.revertItem(item.id);
  });
  actions.appendChild(btnRevert);

  statusCol.appendChild(actions);
  row.appendChild(statusCol);

  return row;
}

function buildControlWidget(item: RegisterItem, store: DebuggerStore): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'ctrlWrap';

  const cur = item.currentValue ?? item.min;

  if (item.uiType === 'checkbox' && item.totalBits <= 1) {
    const label = document.createElement('label');
    label.className = 'toggleSwitch';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = cur !== 0;
    input.addEventListener('change', () => {
      void store.updateItemValue(item.id, input.checked ? 1 : 0);
    });
    const track = document.createElement('span');
    track.className = 'toggleTrack';
    const stateText = document.createElement('span');
    stateText.className = 'toggleText';
    stateText.textContent = cur !== 0 ? '1 (ON)' : '0 (OFF)';
    label.appendChild(input);
    label.appendChild(track);
    label.appendChild(stateText);
    wrap.appendChild(label);
    return wrap;
  }

  // Multi-bit bitmask checkboxes (e.g. gcr_pe_en_ch_11_00 [11:0], en_pe_enhance_ch [15:0])
  if (item.uiType === 'checkbox' && item.totalBits > 1 && item.totalBits <= 16) {
    const maskWrap = document.createElement('div');
    maskWrap.className = 'bitmaskCtrl';
    const bitCount = item.totalBits;
    const allOnes = ((1 << bitCount) - 1) & 0xffff;
    const valInt = Math.trunc(cur) & allOnes;

    const pills = document.createElement('div');
    pills.className = 'bitmaskPills';
    for (let b = 0; b < bitCount; b += 1) {
      const on = ((valInt >>> b) & 1) === 1;
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'bmBit' + (on ? ' on' : '');
      pill.textContent = String(b);
      pill.title = `Bit ${b} (CH${b}) = ${on ? 1 : 0}; click to toggle`;
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = (valInt ^ (1 << b)) & allOnes;
        void store.updateItemValue(item.id, next);
      });
      pills.appendChild(pill);
    }
    maskWrap.appendChild(pills);

    const tools = document.createElement('div');
    tools.className = 'bitmaskTools';
    const btnAllOn = document.createElement('button');
    btnAllOn.type = 'button';
    btnAllOn.className = 'miniBtn';
    btnAllOn.textContent = 'All 1';
    btnAllOn.addEventListener('click', (e) => {
      e.stopPropagation();
      void store.updateItemValue(item.id, allOnes);
    });
    const btnAllOff = document.createElement('button');
    btnAllOff.type = 'button';
    btnAllOff.className = 'miniBtn';
    btnAllOff.textContent = 'All 0';
    btnAllOff.addEventListener('click', (e) => {
      e.stopPropagation();
      void store.updateItemValue(item.id, 0);
    });
    const hexInput = document.createElement('input');
    hexInput.type = 'text';
    hexInput.className = 'ctrlHexMini';
    hexInput.value = formatHex(valInt, Math.ceil(bitCount / 4));
    const commitHex = (): void => {
      const raw = hexInput.value.trim();
      const parsed = /^0x[0-9a-f]+$/i.test(raw)
        ? Number.parseInt(raw.slice(2), 16)
        : Number.parseInt(raw, 10);
      if (Number.isFinite(parsed)) {
        void store.updateItemValue(item.id, parsed & allOnes);
      } else {
        hexInput.value = formatHex(valInt, Math.ceil(bitCount / 4));
      }
    };
    hexInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        hexInput.blur();
      }
    });
    hexInput.addEventListener('blur', commitHex);

    tools.appendChild(btnAllOn);
    tools.appendChild(btnAllOff);
    tools.appendChild(hexInput);
    maskWrap.appendChild(tools);
    wrap.appendChild(maskWrap);
    return wrap;
  }

  // Wide 17..32-bit hex/bitfield editor (e.g. P2P_CMD0 / P2P_CMD1 [0x0,0xFFFFFFFF], LPLL_SET [31:0])
  if (item.totalBits > 16 && (item.uiType === 'checkbox' || item.displayFormat === 'hex')) {
    const bitCount = Math.min(32, item.totalBits);
    const valU32 = (Math.max(0, Math.trunc(cur)) >>> 0);
    const digits = Math.max(4, Math.ceil(bitCount / 4));
    const expanded = store.getState().expandedBitItems.has(item.id);

    const wideWrap = document.createElement('div');
    wideWrap.className = 'wideHexCtrl';

    const topRow = document.createElement('div');
    topRow.className = 'wideHexTop';

    const hexInput = document.createElement('input');
    hexInput.type = 'text';
    hexInput.className = 'wideHexInput';
    hexInput.value = formatHex(valU32, digits);
    hexInput.title = `32-bit hex editor (range [0x0, ${formatHex(item.max, digits)}]; press Enter to apply)`;

    const commitWideHex = (): void => {
      const raw = hexInput.value.trim();
      if (!raw) return;
      const parsed = /^0x[0-9a-f]+$/i.test(raw)
        ? Number.parseInt(raw.slice(2), 16)
        : /^[0-9a-f]+$/i.test(raw) && /[a-f]/i.test(raw)
          ? Number.parseInt(raw, 16)
          : Number.parseInt(raw, 10);
      if (!Number.isFinite(parsed) || parsed < 0) {
        hexInput.value = formatHex(valU32, digits);
        return;
      }
      const nextU32 = parsed >>> 0;
      if (nextU32 === valU32) return;
      void store.updateItemValue(item.id, nextU32);
    };
    hexInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        hexInput.blur();
      }
    });
    hexInput.addEventListener('blur', commitWideHex);

    const byteGroup = document.createElement('span');
    byteGroup.className = 'byteGroup';
    const b3 = ((valU32 >>> 24) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    const b2 = ((valU32 >>> 16) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    const b1 = ((valU32 >>> 8) & 0xff).toString(16).padStart(2, '0').toUpperCase();
    const b0 = (valU32 & 0xff).toString(16).padStart(2, '0').toUpperCase();
    byteGroup.textContent = bitCount > 24 ? `${b3} ${b2} ${b1} ${b0}` : `${b2} ${b1} ${b0}`;
    byteGroup.title = 'Byte breakdown (MSB → LSB)';

    const btnExpand = document.createElement('button');
    btnExpand.type = 'button';
    btnExpand.className = 'miniBtn' + (expanded ? ' miniBtnAccent' : '');
    btnExpand.textContent = expanded ? `${bitCount}b ▴` : `${bitCount}b ▾`;
    btnExpand.title = 'Expand/collapse per-bit toggles (click any bit to flip live)';
    btnExpand.addEventListener('click', (e) => {
      e.stopPropagation();
      store.toggleExpandBits(item.id);
    });

    topRow.appendChild(hexInput);
    topRow.appendChild(byteGroup);
    topRow.appendChild(btnExpand);
    wideWrap.appendChild(topRow);

    if (expanded) {
      const bitPanel = document.createElement('div');
      bitPanel.className = 'wide32BitPanel';
      const rowsDef: Array<{ label: string; hi: number; lo: number }> = [
        { label: `HI [${bitCount - 1}:16]`, hi: bitCount - 1, lo: 16 },
        { label: 'LO [15:0]', hi: 15, lo: 0 },
      ];
      for (const rDef of rowsDef) {
        if (rDef.hi < rDef.lo) continue;
        const rowEl = document.createElement('div');
        rowEl.className = 'wide32Row';
        const lbl = document.createElement('span');
        lbl.className = 'wide32Lbl';
        lbl.textContent = rDef.label;
        rowEl.appendChild(lbl);

        const pills = document.createElement('div');
        pills.className = 'bitmaskPills';
        for (let b = rDef.hi; b >= rDef.lo; b -= 1) {
          const on = ((valU32 >>> b) & 1) === 1;
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'bmBit' + (on ? ' on' : '');
          pill.textContent = String(b);
          pill.title = `Bit ${b} = ${on ? 1 : 0}; click to toggle`;
          pill.addEventListener('click', (e) => {
            e.stopPropagation();
            const next = (valU32 ^ ((1 << b) >>> 0)) >>> 0;
            void store.updateItemValue(item.id, next);
          });
          pills.appendChild(pill);
        }
        rowEl.appendChild(pills);
        bitPanel.appendChild(rowEl);
      }
      wideWrap.appendChild(bitPanel);
    }

    wrap.appendChild(wideWrap);
    return wrap;
  }

  if (item.uiType === 'combobox' && item.options.length > 0) {
    const select = document.createElement('select');
    select.className = 'ctrlSelect';
    const hasCurrent = item.options.some((o) => o.value === cur);
    if (!hasCurrent && item.currentValue !== null) {
      const customOpt = document.createElement('option');
      customOpt.value = String(cur);
      customOpt.textContent = `${cur}: (current)`;
      select.appendChild(customOpt);
    }
    for (const opt of item.options) {
      const el = document.createElement('option');
      el.value = String(opt.value);
      el.textContent = `${opt.value}: ${opt.label}`;
      select.appendChild(el);
    }
    select.value = String(cur);
    select.addEventListener('change', () => {
      const next = Number.parseInt(select.value, 10);
      if (Number.isFinite(next)) {
        void store.updateItemValue(item.id, next);
      }
    });
    wrap.appendChild(select);
    return wrap;
  }

  // Scrollbar / Scrollbar+Editbox / Editbox
  const span = item.max - item.min;
  const showSlider =
    (item.uiType === 'scrollbar' || item.uiType === 'scrollbar_editbox') &&
    span > 0 &&
    span <= 16777215;

  if (showSlider) {
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'ctrlSlider';
    slider.min = String(item.min);
    slider.max = String(item.max);
    slider.step = '1';
    slider.value = String(Math.max(item.min, Math.min(item.max, cur)));

    slider.addEventListener('input', () => {
      const numBox = wrap.querySelector<HTMLInputElement>('.ctrlNumInput');
      const v = Number.parseInt(slider.value, 10);
      if (numBox && Number.isFinite(v)) {
        numBox.value = item.displayFormat === 'hex' ? formatHex(v, 2) : String(v);
      }
    });
    slider.addEventListener('change', () => {
      const v = Number.parseInt(slider.value, 10);
      if (Number.isFinite(v)) {
        void store.updateItemValue(item.id, v);
      }
    });
    wrap.appendChild(slider);
  }

  const isPctFloat = item.sscRole === 'percentage';
  const stepDelta = isPctFloat ? 0.5 : 1;

  // Stepper (- / input / +) — super ergonomic for live oscilloscope LCNT/PCNT/Eye tuning!
  const stepper = document.createElement('div');
  stepper.className = 'ctrlStepper';

  const btnDec = document.createElement('button');
  btnDec.type = 'button';
  btnDec.className = 'stepBtn';
  btnDec.textContent = '−';
  btnDec.title = isPctFloat ? 'Decrease by 0.5%' : 'Decrease by 1';
  btnDec.disabled = cur <= item.min;
  btnDec.addEventListener('click', (e) => {
    e.stopPropagation();
    void store.updateItemValue(item.id, (item.currentValue ?? item.min) - stepDelta);
  });

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'ctrlNumInput';
  input.value =
    item.currentValue === null
      ? ''
      : item.displayFormat === 'hex'
        ? formatHex(item.currentValue, 2)
        : String(item.currentValue);
  input.placeholder = `${item.min}..${item.max}`;
  input.title = isPctFloat
    ? `Range [${item.min}, ${item.max}]%, supports decimals (e.g. 0.5 / 1.5); press Enter to apply`
    : `Range [${item.min}, ${item.max}], decimal or 0x hex; press Enter to apply`;

  const commitInput = (): void => {
    const raw = input.value.trim();
    if (!raw) return;
    const parsed = /^0x[0-9a-f]+$/i.test(raw)
      ? Number.parseInt(raw.slice(2), 16)
      : isPctFloat
        ? Number.parseFloat(raw)
        : Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) {
      input.value =
        item.currentValue === null
          ? ''
          : item.displayFormat === 'hex'
            ? formatHex(item.currentValue, 2)
            : String(item.currentValue);
      return;
    }
    if (parsed === item.currentValue) return;
    void store.updateItemValue(item.id, parsed);
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      input.blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      void store.updateItemValue(item.id, (item.currentValue ?? item.min) + stepDelta);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      void store.updateItemValue(item.id, (item.currentValue ?? item.min) - stepDelta);
    }
  });
  input.addEventListener('blur', commitInput);

  const btnInc = document.createElement('button');
  btnInc.type = 'button';
  btnInc.className = 'stepBtn';
  btnInc.textContent = '+';
  btnInc.title = isPctFloat ? 'Increase by 0.5%' : 'Increase by 1';
  btnInc.disabled = cur >= item.max;
  btnInc.addEventListener('click', (e) => {
    e.stopPropagation();
    void store.updateItemValue(item.id, (item.currentValue ?? item.min) + stepDelta);
  });

  stepper.appendChild(btnDec);
  stepper.appendChild(input);
  stepper.appendChild(btnInc);
  wrap.appendChild(stepper);

  if (item.displayFormat === 'dec' && item.currentValue !== null && item.max > 15) {
    const hexHint = document.createElement('span');
    hexHint.className = 'hexHint';
    hexHint.textContent = formatHex(item.currentValue, 2);
    wrap.appendChild(hexHint);
  }

  return wrap;
}

export async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}
