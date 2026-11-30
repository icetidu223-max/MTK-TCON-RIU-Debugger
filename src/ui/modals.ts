import { DEFAULT_BANK_PREFIX_RULES, formatHex, formatRiuBankHex } from '../core/riuCodec';
import type { RiuBankMode } from '../core/types';
import type { DebuggerStore } from '../state/store';
import { copyToClipboard } from './paramControls';

export function renderActiveModal(host: HTMLElement, store: DebuggerStore): void {
  const st = store.getState();
  host.innerHTML = '';
  if (!st.activeModal) {
    host.classList.add('hidden');
    return;
  }
  host.classList.remove('hidden');

  const backdrop = document.createElement('div');
  backdrop.className = 'modalBackdrop';
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) store.setModal(null);
  });

  const dialog = document.createElement('div');
  dialog.className = 'modalDialog';

  if (st.activeModal === 'banks') {
    buildBanksModal(dialog, store);
  } else if (st.activeModal === 'script') {
    buildScriptModal(dialog, store);
  } else if (st.activeModal === 'save') {
    buildSaveModal(dialog, store);
  }

  backdrop.appendChild(dialog);
  host.appendChild(backdrop);
}

function createModalHeader(title: string, store: DebuggerStore): HTMLElement {
  const header = document.createElement('div');
  header.className = 'modalHeader';
  const h = document.createElement('h3');
  h.textContent = title;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'iconBtn';
  close.textContent = '✕';
  close.addEventListener('click', () => store.setModal(null));
  header.appendChild(h);
  header.appendChild(close);
  return header;
}

function buildBanksModal(dialog: HTMLElement, store: DebuggerStore): void {
  const st = store.getState();
  dialog.appendChild(createModalHeader('RIU Bank Address Mapping (16-bit / 20-bit)', store));

  const body = document.createElement('div');
  body.className = 'modalBody';

  const note = document.createElement('p');
  note.className = 'modalNote';
  note.textContent =
    'Addressing width is auto-detected from the chip family and Main sheet: MT9603 / MT9016 / MT9633 use 20-bit prefixed bank IDs (0x0000–0x7FFF → 0x1xxxx, 0xA000–0xAFFF → 0x3xxxx), while MT9216 / MT9011 / MT9219 use raw 16-bit bank IDs without prefixes (e.g. 0x1031, 0x111E, 0x3038).';
  body.appendChild(note);

  const modeRow = document.createElement('div');
  modeRow.className = 'wordEditorInputs';
  modeRow.innerHTML = `<label><strong>RIU Bank Addressing Mode:</strong></label>`;
  const modeSelect = document.createElement('select');
  modeSelect.className = 'selectCompact';
  modeSelect.innerHTML = `
    <option value="20bit">20-bit Prefixed (MT9603 / MT9016 / MT9633, e.g. 0x12446 / 0x3A377)</option>
    <option value="16bit">16-bit Raw (MT9216 / MT9011 / MT9219, e.g. 0x111E / 0x1031 / 0x3038)</option>
  `;
  modeSelect.value = st.workbook.riuBankMode;
  modeRow.appendChild(modeSelect);
  body.appendChild(modeRow);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'modalTableWrap';
  const table = document.createElement('table');
  table.className = 'modalTable';
  table.innerHTML =
    '<thead><tr><th>Bank Name</th><th>Excel 16-bit</th><th>Effective RIU Bank Address (Editable)</th></tr></thead>';
  const tbody = document.createElement('tbody');

  const inputs = new Map<string, HTMLInputElement>();
  for (const bank of st.workbook.banks) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = bank.name;
    const td16 = document.createElement('td');
    td16.innerHTML = `<code>${formatHex(bank.bank16, 4)}</code>`;
    const td20 = document.createElement('td');
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'modalCodeInput';
    input.value = formatRiuBankHex(bank.riuBank20);
    inputs.set(bank.name.toUpperCase(), input);
    td20.appendChild(input);

    tr.appendChild(tdName);
    tr.appendChild(td16);
    tr.appendChild(td20);
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  body.appendChild(tableWrap);
  dialog.appendChild(body);

  const footer = document.createElement('div');
  footer.className = 'modalFooter';

  const btnReset = document.createElement('button');
  btnReset.type = 'button';
  btnReset.className = 'btn';
  btnReset.textContent = 'Reset Mode Defaults';
  btnReset.addEventListener('click', () => {
    store.updateBankOverrides(DEFAULT_BANK_PREFIX_RULES, {}, modeSelect.value as RiuBankMode);
    store.setModal(null);
  });

  const btnApply = document.createElement('button');
  btnApply.type = 'button';
  btnApply.className = 'btn btnPrimary';
  btnApply.textContent = 'Apply Mapping';
  btnApply.addEventListener('click', () => {
    const chosenMode = modeSelect.value as RiuBankMode;
    const modeChanged = chosenMode !== st.workbook.riuBankMode;
    const overrides: Record<string, number> = modeChanged ? {} : { ...st.bankOverrides };
    if (!modeChanged) {
      for (const bank of st.workbook.banks) {
        const inp = inputs.get(bank.name.toUpperCase());
        if (!inp) continue;
        const raw = inp.value.trim();
        if (/^0x[0-9a-f]+$/i.test(raw)) {
          const parsed = Number.parseInt(raw.slice(2), 16);
          if (Number.isFinite(parsed) && parsed !== bank.riuBank20) {
            overrides[bank.name.toUpperCase()] = parsed;
          }
        }
      }
    }
    store.updateBankOverrides(st.prefixRules, overrides, chosenMode);
    store.setModal(null);
  });

  footer.appendChild(btnReset);
  footer.appendChild(btnApply);
  dialog.appendChild(footer);
}

function buildScriptModal(dialog: HTMLElement, store: DebuggerStore): void {
  const modified = store.getModifiedItems();
  dialog.appendChild(
    createModalHeader(`Generate riuinfo Shell Script (${modified.length} modified)`, store),
  );

  const body = document.createElement('div');
  body.className = 'modalBody';

  const scriptText =
    modified.length > 0
      ? store.buildScriptForModified()
      : '# No registers have been modified yet.\n# Edit any parameter to generate ready-to-run riuinfo shell commands (including atomic GPO VSync latches).\n';

  const pre = document.createElement('textarea');
  pre.className = 'scriptTextarea';
  pre.readOnly = true;
  pre.value = scriptText;
  body.appendChild(pre);
  dialog.appendChild(body);

  const footer = document.createElement('div');
  footer.className = 'modalFooter';

  const btnCopy = document.createElement('button');
  btnCopy.type = 'button';
  btnCopy.className = 'btn btnPrimary';
  btnCopy.textContent = 'Copy All Commands';
  btnCopy.disabled = modified.length === 0;
  btnCopy.addEventListener('click', () => {
    void copyToClipboard(scriptText).then(() => {
      store.showToast('ok', 'Copied riuinfo script to clipboard');
    });
  });

  const btnDownload = document.createElement('button');
  btnDownload.type = 'button';
  btnDownload.className = 'btn';
  btnDownload.textContent = 'Export .sh File';
  btnDownload.disabled = modified.length === 0;
  btnDownload.addEventListener('click', () => {
    const blob = new Blob([scriptText], { type: 'text/x-shellscript;charset=utf-8' });
    triggerDownload(blob, 'tcon_riu_patch.sh');
  });

  footer.appendChild(btnDownload);
  footer.appendChild(btnCopy);
  dialog.appendChild(footer);
}

function buildSaveModal(dialog: HTMLElement, store: DebuggerStore): void {
  const st = store.getState();
  const patches = store.getPatches();
  dialog.appendChild(createModalHeader(`Lossless Excel Export (${patches.length} changes)`, store));

  const body = document.createElement('div');
  body.className = 'modalBody';

  const note = document.createElement('p');
  note.className = 'modalNote';
  note.textContent =
    st.workbook.sourceExt === 'xls'
      ? `Performs binary cell-level BIFF8 .xls patching (preserving 100% of original styles, column widths, History sheet${st.workbook.wasEncrypted ? ', and original RC4 encryption' : ''}) and saves a timestamped copy without overwriting the source file.`
      : `Performs targeted ZIP XML cell patching on the original .${st.workbook.sourceExt} workbook (preserving all styles and untouched sheets) and saves a timestamped copy.`;
  body.appendChild(note);

  if (patches.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'emptyState';
    empty.textContent = 'No modified registers to save.';
    body.appendChild(empty);
  } else {
    const tableWrap = document.createElement('div');
    tableWrap.className = 'modalTableWrap';
    const table = document.createElement('table');
    table.className = 'modalTable';
    table.innerHTML =
      '<thead><tr><th>Sheet!Cell</th><th>Group / Name</th><th>Original</th><th>New Value</th></tr></thead>';
    const tbody = document.createElement('tbody');
    for (const p of patches) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><code>${escapeHtml(p.sheet)}!${escapeHtml(p.cell)}</code></td><td>${escapeHtml(p.group ?? '')} / <strong>${escapeHtml(p.name ?? '')}</strong></td><td><code>${escapeHtml(String(p.oldValue ?? '—'))}</code></td><td class="diffNewCell"><code>${escapeHtml(String(p.newValue ?? '—'))}</code></td>`;
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    body.appendChild(tableWrap);
  }
  dialog.appendChild(body);

  const footer = document.createElement('div');
  footer.className = 'modalFooter';

  const btnCancel = document.createElement('button');
  btnCancel.type = 'button';
  btnCancel.className = 'btn';
  btnCancel.textContent = 'Cancel';
  btnCancel.addEventListener('click', () => store.setModal(null));

  const btnSave = document.createElement('button');
  btnSave.type = 'button';
  btnSave.className = 'btn btnPrimary';
  btnSave.textContent = `Export Patched .${st.workbook.sourceExt === 'xls' ? 'xls' : st.workbook.sourceExt}`;
  btnSave.disabled = patches.length === 0;
  btnSave.addEventListener('click', () => {
    try {
      const res = store.exportLosslessWorkbook();
      const mime =
        st.workbook.sourceExt === 'xls'
          ? 'application/vnd.ms-excel'
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const copy = Uint8Array.from(res.bytes);
      triggerDownload(new Blob([copy], { type: mime }), res.fileName);
      store.appendLog('info', `Exported ${res.fileName} — ${res.modeLabel}`);
      store.showToast('ok', `Exported ${res.fileName}`);
      store.setModal(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      store.showToast('err', `Export failed: ${msg}`, 5000);
    }
  });

  footer.appendChild(btnCancel);
  footer.appendChild(btnSave);
  dialog.appendChild(footer);
}

function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
