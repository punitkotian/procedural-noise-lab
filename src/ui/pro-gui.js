export class ProGUI {
  #intervals = [];
  #globalClickListener = null;
  #onMouseMove = null;
  #onMouseUp = null;

  constructor(title = "CONTROL PANEL", isOpen = true, storageKey = null) {
    this.storageKey = storageKey;
    this.state = this.#loadState();
    this.controls = [];

    this.container = document.createElement("div");
    this.container.className = "gui-container";

    if (this.state.__guiPos) {
      const savedPos = this.state.__guiPos;

      const left = savedPos.left * window.innerWidth;
      const top = savedPos.top * window.innerHeight;

      this.container.style.left = left + "px";
      this.container.style.top = top + "px";
    }

    // Master Toggle Header
    this.header = document.createElement("div");
    this.header.className = "gui-main-header";
    this.header.innerHTML = `
      <div class="header-left">
        <span>${title}</span>
        <span class="main-arrow">▼</span>
      </div>
      <button class="gui-reset-btn" title="Reset to Defaults">↺</button>
`;

    this.wrapper = document.createElement("div");
    this.wrapper.className = "gui-content-wrapper";

    this.container.appendChild(this.header);
    this.container.appendChild(this.wrapper);
    document.body.appendChild(this.container);

    const resetBtn = this.header.querySelector(".gui-reset-btn");

    resetBtn.onmousedown = (e) => {
      e.stopPropagation();
    };

    resetBtn.onmouseup = (e) => {
      e.stopPropagation();
    };

    resetBtn.onclick = async (e) => {
      e.stopPropagation();

      const confirmed = await this.#confirmCustom(
        "Reset all settings to default?",
      );

      if (confirmed) {
        this.reset();
      }
    };
    if (!isOpen) {
      this.#toggleMain();
    }

    window.addEventListener("resize", () => this.#clampToViewport());
    this.wrapper.addEventListener(
      "wheel",
      (e) => {
        const scrollTop = this.wrapper.scrollTop;
        const scrollHeight = this.wrapper.scrollHeight;
        const height = this.wrapper.offsetHeight;
        const delta = e.deltaY;

        if (
          (delta < 0 && scrollTop <= 0) ||
          (delta > 0 && scrollTop + height >= scrollHeight)
        ) {
          e.preventDefault();
        }
      },
      { passive: false },
    );

    this.#enableDragging();
    this.#setupGlobalListeners();
  }

  #clampToViewport() {
    const panelWidth = this.container.offsetWidth;
    const panelHeight = this.container.offsetHeight;

    const maxX = window.innerWidth - panelWidth;
    const maxY = window.innerHeight - panelHeight;

    let x = this.container.offsetLeft;
    let y = this.container.offsetTop;

    x = Math.max(0, Math.min(x, maxX));
    y = Math.max(0, Math.min(y, maxY));

    this.container.style.left = x + "px";
    this.container.style.top = y + "px";
  }

  #setupGlobalListeners() {
    this.#globalClickListener = (e) => {
      const selects = this.container.querySelectorAll(".gui-select.is-open");
      selects.forEach((select) => {
        if (!select.contains(e.target)) {
          select.classList.remove("is-open");
        }
      });
    };
    window.addEventListener("click", this.#globalClickListener);
  }

  destroy() {
    this.#intervals.forEach((id) => clearInterval(id));
    this.#intervals = [];

    window.removeEventListener("click", this.#globalClickListener);
    window.removeEventListener("mousemove", this.#onMouseMove);
    window.removeEventListener("mouseup", this.#onMouseUp);

    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }

  #loadState() {
    if (!this.storageKey) return {};
    const saved = localStorage.getItem(this.storageKey);
    return saved ? JSON.parse(saved) : {};
  }

  #saveState(key, value) {
    if (!this.storageKey) return;
    this.state[key] = value;
    localStorage.setItem(this.storageKey, JSON.stringify(this.state));
  }

  #getValue(key, defaultValue) {
    return this.state[key] !== undefined ? this.state[key] : defaultValue;
  }

  reset() {
    this.state = {};
    if (this.storageKey) localStorage.removeItem(this.storageKey);

    this.controls.forEach((ctrl) => {
      const { type, defaultValue, callback, elements, key, options } = ctrl;
      switch (type) {
        case "slider":
          elements.num.value = defaultValue;
          elements.range.value = defaultValue;
          break;
        case "checkbox":
          elements.input.checked = defaultValue;
          break;
        case "color":
          elements.input.value = defaultValue;
          elements.label.innerText = defaultValue.toUpperCase();
          break;
        case "select":
          elements.curSpan.innerText = defaultValue;
          elements.options.forEach((opt) => {
            opt.classList.toggle("is-active", opt.dataset.val === defaultValue);
          });
          break;
        default:
          break;
      }
      if (callback) callback(defaultValue);
    });
  }

  #confirmCustom(message) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.className = "gui-modal-overlay";

      overlay.innerHTML = `
      <div class="gui-modal">
        <div class="gui-modal-msg">${message}</div>
        <div class="gui-modal-btns">
          <button class="gui-modal-btn cancel">Cancel</button>
          <button class="gui-modal-btn confirm">Reset</button>
        </div>
      </div>
    `;

      const close = (result) => {
        document.body.removeChild(overlay);
        resolve(result);
      };

      overlay.querySelector(".cancel").onclick = () => close(false);
      overlay.querySelector(".confirm").onclick = () => close(true);

      document.body.appendChild(overlay);
    });
  }
  #toggleMain() {
    const isHidden = this.wrapper.classList.toggle("is-hidden");
    this.header.classList.toggle("is-minimized", isHidden);
  }

  #createRow(label, innerHTML) {
    const row = document.createElement("div");
    row.className = "gui-row";
    row.innerHTML = `<div class="gui-label">${label}</div><div class="gui-input-wrap">${innerHTML}</div>`;
    return row;
  }

  #updateBinding(obj, prop, val) {
    if (obj && prop) obj[prop] = val;
  }

  addFolder(name, isOpen = true, props = {}) {
    const folderKey = props.key || name;

    const savedHidden = this.#getValue(`__hidden.${folderKey}`, false);

    const folder = document.createElement("div");
    folder.className = "gui-folder";

    if (savedHidden) {
      folder.classList.add("is-hidden");
    }

    const header = document.createElement("div");
    header.className = "gui-folder-header";

    header.innerHTML = `
  <span>${name}</span>
  <div class="folder-actions">
    <span class="folder-arrow">▼</span>
  </div>
`;

    const content = document.createElement("div");
    content.className = "gui-folder-content";

    folder.appendChild(header);
    folder.appendChild(content);
    this.wrapper.appendChild(folder);

    return {
      folder,
      content,
    };
  }

  addSlider(folder, props = {}) {
    const {
      label = "Slider",
      object = null,
      property = null,
      value = 0,
      min = 0,
      max = 100,
      step = 1,
      callback = null,
      key = props.key || property || label,
    } = props;
    const factoryValue = object && property ? object[property] : value;
    const savedValue = this.#getValue(key, factoryValue);
    const row = this.#createRow(
      label,
      `<input type="number" class="num-in" min="${min}" max="${max}" value="${savedValue}" step="${step}">
      <input type="range" class="range-in" min="${min}" max="${max}" step="${step}" value="${savedValue}">`,
    );

    const n = row.querySelector(".num-in");
    const r = row.querySelector(".range-in");
    const update = (v) => {
      let numVal = parseFloat(v);
      numVal = Math.max(min, Math.min(max, numVal));
      n.value = numVal;
      r.value = numVal;

      this.#updateBinding(object, property, numVal);
      this.#saveState(key, numVal);
      if (callback) callback(numVal);
    };

    n.oninput = () => update(n.value);
    r.oninput = () => update(r.value);

    this.controls.push({
      type: "slider",
      key,
      object,
      property,
      defaultValue: factoryValue,
      callback,
      elements: { num: n, range: r },
    });

    update(savedValue);
    folder.appendChild(row);
  }

  addSelect(folder, props = {}) {
    const {
      label = "Slider",
      options = [],
      object = null,
      property = null,
      value = options[0],
      callback = null,
      key = props.key || property || label,
    } = props;

    const factoryValue = object && property ? object[property] : value;
    const savedValue = this.#getValue(key, factoryValue);

    const optionsHtml = options
      .map(
        (opt) =>
          `<div class="gui-option ${opt === savedValue ? "is-active" : ""}" data-val="${opt}">${opt}</div>`,
      )
      .join("");
    const row = this.#createRow(
      label,
      `<div class="gui-select" tabIndex=0>
                <div class="gui-select-trigger">
                    <span class="cur-val">${savedValue}</span><span class="sel-arrow">▼</span>
                </div>
                <div class="gui-select-menu">${optionsHtml}</div>
             </div>`,
    );

    const select = row.querySelector(".gui-select");
    const curSpan = row.querySelector(".cur-val");
    const optionElements = row.querySelectorAll(".gui-option");

    const update = (val) => {
      curSpan.innerText = val;
      optionElements.forEach((o) =>
        o.classList.toggle("is-active", o.dataset.val === val),
      );

      this.#updateBinding(object, property, val);
      this.#saveState(key, val);

      if (callback) callback(val);
    };
    select.onclick = (e) => {
      e.stopPropagation();
      this.container
        .querySelectorAll(".gui-select")
        .forEach((s) => s !== select && s.classList.remove("is-open"));
      select.classList.toggle("is-open");
    };

    optionElements.forEach((opt) => {
      opt.onclick = (e) => {
        e.stopPropagation();
        update(opt.dataset.val);
        select.classList.remove("is-open");
      };
    });

    this.controls.push({
      type: "select",
      key,
      defaultValue: factoryValue,
      callback,
      elements: { curSpan, options: optionElements },
    });

    update(savedValue);
    folder.appendChild(row);
  }

  addMonitor(folder, props = {}) {
    const { label = "Monitor" } = props;

    const row = this.#createRow(label, `<div class="gui-value-text">0</div>`);
    const display = row.querySelector(".gui-value-text");

    folder.appendChild(row);

    return {
      update: (val) => {
        if (display.innerText !== String(val)) {
          display.innerText = val;
        }
      },
    };
  }

  addColor(folder, props = {}) {
    const {
      label = "Color",
      object = null,
      property = null,
      value = "#FFFFFF", // Default color
      callback = null,
      key = props.key || property || label,
    } = props;
    const factoryValue = object && property ? object[property] : value;
    const savedValue = this.#getValue(key, factoryValue);

    const row = this.#createRow(
      label,
      `<span class="gui-hex-label">${savedValue.toUpperCase()}</span>
             <input type="color" class="gui-color-input" value="${savedValue}">`,
    );

    const input = row.querySelector(".gui-color-input");
    const hexLabel = row.querySelector(".gui-hex-label");

    const update = (v) => {
      const currentVal = v.toUpperCase();

      input.value = currentVal;
      hexLabel.innerText = currentVal;

      this.#updateBinding(object, property, currentVal);
      this.#saveState(key, currentVal);

      if (callback) callback(currentVal);
    };

    input.oninput = () => update(input.value);

    this.controls.push({
      type: "color",
      key,
      defaultValue: factoryValue,
      callback,
      elements: { input, label: hexLabel },
    });

    update(savedValue);
    folder.appendChild(row);
  }

  addCheckbox(folder, props = {}) {
    const {
      label,
      object,
      property,
      value = false,
      callback,
      key = label,
    } = props;

    const factoryValue = object && property ? object[property] : value;
    const savedValue = this.#getValue(key, factoryValue);

    const row = this.#createRow(
      label,
      `<input type="checkbox" class="gui-checkbox-in" ${savedValue ? "checked" : ""}>`,
    );

    const input = row.querySelector(".gui-checkbox-in");

    const update = (v) => {
      input.checked = v;

      this.#updateBinding(object, property, v);
      this.#saveState(key, v);

      if (callback) callback(v);
    };
    input.onchange = () => update(input.checked);

    this.controls.push({
      type: "checkbox",
      key,
      defaultValue: factoryValue,
      callback,
      elements: { input },
    });

    update(savedValue);
    folder.appendChild(row);
  }

  #enableDragging() {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let offsetX = 0;
    let offsetY = 0;
    let moved = false;

    this.container.style.position = "fixed";
    this.container.style.left = this.container.offsetLeft + "px";
    this.container.style.top = this.container.offsetTop + "px";

    this.header.style.cursor = "move";

    this.header.addEventListener("mousedown", (e) => {
      startX = e.clientX;
      startY = e.clientY;

      offsetX = e.clientX - this.container.offsetLeft;
      offsetY = e.clientY - this.container.offsetTop;

      moved = false;
      isDragging = true;

      document.body.style.userSelect = "none";
    });

    this.#onMouseMove = (e) => {
      if (!isDragging) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      // If moved more than 4px, treat as drag
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        moved = true;
      }

      if (!moved) return;

      const panelWidth = this.container.offsetWidth;
      const panelHeight = this.container.offsetHeight;

      const maxX = window.innerWidth - panelWidth;
      const maxY = window.innerHeight - panelHeight;

      let newX = e.clientX - offsetX;
      let newY = e.clientY - offsetY;

      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));

      this.container.style.left = newX + "px";
      this.container.style.top = newY + "px";
    };

    this.#onMouseUp = () => {
      if (!isDragging) return;

      document.body.style.userSelect = "";
      isDragging = false;

      if (!moved) {
        this.#toggleMain();
      } else {
        const left = this.container.offsetLeft / window.innerWidth;
        const top = this.container.offsetTop / window.innerHeight;

        this.#saveState("__guiPos", { left, top });
      }
    };

    window.addEventListener("mousemove", this.#onMouseMove);
    window.addEventListener("mouseup", this.#onMouseUp);
  }

  loadConfig(config) {
    const processFolder = (folderName, folderData, parentPath = "") => {
      const folder = this.addFolder(folderName, folderData.isOpen !== false);

      folderData.controls.forEach((ctrl) => {
        const targetObj = ctrl.obj || folderData.obj;
        const targetProp = ctrl.prop;

        // Construct full key path: parent.folder.property
        const baseKey = parentPath ? `${parentPath}.${folderName}` : folderName;
        const keyPath =
          ctrl.key || (targetProp ? `${baseKey}.${targetProp}` : baseKey);

        switch (ctrl.type || folderData.type) {
          case "slider":
            this.addSlider(folder, {
              label: ctrl.label || targetProp,
              object: targetObj,
              property: targetProp,
              min: ctrl.min ?? 0,
              max: ctrl.max ?? 100,
              step: ctrl.step ?? 1,
              value: ctrl.value,
              callback: ctrl.callback,
              key: keyPath,
            });
            break;

          case "checkbox":
            this.addCheckbox(folder, {
              label: ctrl.label || targetProp,
              object: targetObj,
              property: targetProp,
              value: ctrl.value,
              callback: ctrl.callback,
              key: keyPath,
            });
            break;

          case "select":
            this.addSelect(folder, {
              label: ctrl.label || targetProp,
              options: ctrl.options,
              object: targetObj,
              property: targetProp,
              value: ctrl.value,
              callback: ctrl.callback,
              key: keyPath,
            });
            break;

          case "color":
            this.addColor(folder, {
              label: ctrl.label || targetProp,
              object: targetObj,
              property: targetProp,
              value: ctrl.value,
              callback: ctrl.callback,
              key: keyPath,
            });
            break;

          case "monitor":
            this.monitors = this.monitors || {};
            this.monitors[ctrl.label] = this.addMonitor(folder, {
              label: ctrl.label,
            });
            break;
        }
      });
    };

    Object.entries(config).forEach(([folderName, folderData]) =>
      processFolder(folderName, folderData),
    );
  }
}
