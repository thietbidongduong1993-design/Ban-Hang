document.addEventListener("DOMContentLoaded", () => {
  const W = 1200;
  const SCALE = 3;
  const IMAGE_H = 900;
  const ROW_H = 110;
  const LABEL_W = 515;
  const PAD = 28;
  const BLUE = "#02504c";

  // DANH SÁCH THÔNG SỐ VÀ ICON
  const fields = [
    { icon: "🧱", label: "Nguyên liệu chính" },
    { icon: "🔩", label: "Nguyên liệu phụ" },
    { icon: "↔", label: "Chiều dài" },
    { icon: "↕", label: "Chiều rộng" },
    { icon: "▰", label: "Độ dày" },
    { icon: "⚖", label: "Trọng lượng" },
    { icon: "⬆", label: "Tải trọng" },
    { icon: "📏", label: "Đơn vị tính" },
    { icon: "▦", label: "Chủng loại" },
    { icon: "◎", label: "Xuất xứ" },
  ];

  let selectedImageData = "";
  let selectedImageName = "";

  // XÓA GIAO DIỆN CŨ NẾU ĐÃ TỒN TẠI
  const old = document.getElementById("thongSoModal");
  if (old) old.remove();

  // CSS GIAO DIỆN
  const style = document.createElement("style");

  style.textContent = `
    #thongSoModal {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(0,0,0,.65);
      display: none;
      overflow-y: auto;
      padding: 18px;
      box-sizing: border-box;
     font-family: "Roboto", Arial, sans-serif;
    }

    #thongSoModal .ts-panel {
      width: min(850px, 100%);
      margin: 15px auto;
      background: #fff;
      border-radius: 14px;
      padding: 20px;
      box-sizing: border-box;
    }

    #thongSoModal h2 {
      text-align: center;
      color: #02504c;
      font-size: 27px;
      font-weight: bold;
      margin: 0 0 20px;
    }

    #thongSoModal .ts-title {
      width: 100%;
      box-sizing: border-box;
      padding: 14px;
      font-size: 21px;
      font-weight: bold;
     font-family: "Roboto", Arial, sans-serif;
      border: 1px solid #aaa;
      border-radius: 7px;
      margin-bottom: 12px;
    }

    #thongSoModal .ts-image-box {
      width: 100%;
      height: 300px;
      border: 2px dashed #1682cb;
      border-radius: 10px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f3f8fc;
      margin-bottom: 12px;
    }

    #thongSoModal .ts-image-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    #thongSoModal .ts-image-placeholder {
      color: #777;
      font-size: 18px;
      text-align: center;
      padding: 20px;
      line-height: 1.7;
    }

    #thongSoModal .ts-fields {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }

    #thongSoModal .ts-field {
      display: grid;
      grid-template-columns: 220px 1fr;
      gap: 10px;
      align-items: center;
    }

    #thongSoModal .ts-field label {
      font-size: 19px;
      font-weight: bold;
      color: #174e75;
    }

    #thongSoModal .ts-field textarea {
      width: 100%;
      box-sizing: border-box;
      padding: 12px;
      font-size: 20px;
      font-weight: 600;
  font-family: "Times New Roman", Times, serif;
      border: 1px solid #9cc9e8;
      border-radius: 8px;
      background: #f8fcff;
      min-height: 50px;
      resize: vertical;
    }

    #thongSoModal .ts-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 9px;
      margin-top: 18px;
    }

    #thongSoModal button {
      border: 0;
      border-radius: 7px;
      padding: 13px 15px;
      font-size: 15px;
      font-weight: bold;
    font-family: Tahoma, Arial, sans-serif;
      cursor: pointer;
    }

    #thongSoModal button:active {
      transform: scale(.98);
    }

    #thongSoModal .ts-blue {
      background: #02504c;
      color: white;
    }

    #thongSoModal .ts-green {
      background: #16864b;
      color: white;
    }

    #thongSoModal .ts-orange {
      background: #e58b17;
      color: white;
    }

    #thongSoModal .ts-red {
      background: #c93636;
      color: white;
    }

    #thongSoModal .ts-gray {
      background: #666;
      color: white;
    }

    @media(max-width:600px) {
      #thongSoModal {
        padding: 7px;
      }

      #thongSoModal .ts-panel {
        padding: 13px;
      }

      #thongSoModal h2 {
        font-size: 22px;
      }

      #thongSoModal .ts-field {
        grid-template-columns: 1fr;
        gap: 5px;
      }

      #thongSoModal .ts-field label {
        font-size: 17px;
      }

      #thongSoModal .ts-field textarea {
        font-size: 18px;
      }

      #thongSoModal .ts-image-box {
        height: 230px;
      }

      #thongSoModal .ts-buttons button {
        flex: 1 1 100%;
      }
    }
  `;

  document.head.appendChild(style);

  // TẠO GIAO DIỆN
  const modal = document.createElement("div");
  modal.id = "thongSoModal";

  modal.innerHTML = `
    <div class="ts-panel">

      <h2>THÔNG SỐ SẢN PHẨM</h2>

      <input
        id="tsProductTitle"
        class="ts-title"
        placeholder="Nhập tên sản phẩm..."
      >

      <div class="ts-image-box" id="tsImageBox">
        <div class="ts-image-placeholder">
          CHƯA CÓ ẢNH SẢN PHẨM<br>
          Chọn ảnh để đưa vào khung
        </div>
      </div>

      <div class="ts-buttons"
        style="margin-top:0;margin-bottom:15px">

        <button type="button"
          class="ts-blue"
          id="tsChooseImage">
          🖼 CHỌN ẢNH SẢN PHẨM
        </button>

        <button type="button"
          class="ts-red"
          id="tsDeleteImage">
          ✖ XÓA ẢNH
        </button>

      </div>

      <input
        type="file"
        id="tsImageInput"
        accept="image/png,image/jpeg,image/webp"
        hidden
      >

      <div class="ts-fields" id="tsFields">

        ${fields
          .map(
            (item, i) => `
          <div class="ts-field">

            <label for="tsValue${i}">
              ${item.icon} ${item.label}
            </label>

            <textarea
              id="tsValue${i}"
              data-field="${i}"
              placeholder="Nhập ${item.label.toLowerCase()}..."
            ></textarea>

          </div>
        `,
          )
          .join("")}

      </div>

      <div class="ts-buttons">

        <button type="button"
          class="ts-green"
          id="tsExportFull">
          🖼 XUẤT ẢNH SẢN PHẨM + BẢNG THÔNG SỐ
        </button>

        <button type="button"
          class="ts-blue"
          id="tsExportTable">
          📋 CHỈ XUẤT BẢNG MÔ TẢ THÔNG SỐ
        </button>

        <button type="button"
          class="ts-orange"
          id="tsClearText">
          🧹 XÓA NỘI DUNG, GIỮ ẢNH
        </button>

        <button type="button"
          class="ts-red"
          id="tsReset">
          🔄 LÀM MỚI TOÀN BỘ
        </button>

        <button type="button"
          class="ts-gray"
          id="tsClose">
          ĐÓNG
        </button>

      </div>

    </div>
  `;

  document.body.appendChild(modal);

  const $ = (id) => document.getElementById(id);

  // MỞ VÀ ĐÓNG
  function openModal() {
    modal.style.display = "block";
  }

  function closeModal() {
    modal.style.display = "none";
  }

  const openButton = document.getElementById("btnThongSo");

  if (openButton) {
    openButton.addEventListener("click", openModal);
  }

  $("tsClose").addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // CHỌN ẢNH
  $("tsChooseImage").addEventListener("click", () => {
    $("tsImageInput").click();
  });

  $("tsImageInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn một file hình ảnh.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      selectedImageData = reader.result;
      selectedImageName = file.name;

      $("tsImageBox").innerHTML = "";

      const img = document.createElement("img");
      img.src = selectedImageData;
      img.alt = "Ảnh sản phẩm";

      $("tsImageBox").appendChild(img);
    };

    reader.onerror = () => {
      alert("Không thể đọc ảnh đã chọn.");
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  });

  // XÓA ẢNH
  function showImagePlaceholder() {
    $("tsImageBox").innerHTML = `
      <div class="ts-image-placeholder">
        CHƯA CÓ ẢNH SẢN PHẨM<br>
        Chọn ảnh để đưa vào khung
      </div>
    `;
  }

  $("tsDeleteImage").addEventListener("click", () => {
    selectedImageData = "";
    selectedImageName = "";
    showImagePlaceholder();
  });

  // XÓA NỘI DUNG
  function clearText() {
    $("tsProductTitle").value = "";

    fields.forEach((_, i) => {
      $(`tsValue${i}`).value = "";
    });
  }

  $("tsClearText").addEventListener("click", () => {
    if (!confirm("Xóa tên sản phẩm và toàn bộ thông số, nhưng giữ ảnh?"))
      return;

    clearText();
  });

  // LÀM MỚI TOÀN BỘ
  $("tsReset").addEventListener("click", () => {
    if (!confirm("Làm mới toàn bộ, xóa cả ảnh và nội dung?")) return;

    clearText();

    selectedImageData = "";
    selectedImageName = "";

    showImagePlaceholder();
  });

  // XỬ LÝ KÝ TỰ SVG
  function escapeXML(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  // LẤY DỮ LIỆU
  function getTextValues() {
    return fields.map((item, i) => ({
      icon: item.icon,
      label: item.label,
      value: $(`tsValue${i}`).value.trim(),
    }));
  }

  // CHIA DÒNG
  function wrapText(text, maxChars) {
    const words = String(text || "")
      .split(/\s+/)
      .filter(Boolean);

    const lines = [];
    let line = "";

    for (const word of words) {
      const candidate = line ? line + " " + word : word;

      if (candidate.length > maxChars && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }

    if (line) lines.push(line);

    return lines.length ? lines : [""];
  }

  // VẼ CHỮ SVG
  function svgText(x, y, lines, fontSize, color, weight, maxLines = 3) {
    const visible = lines.slice(0, maxLines);
    const lineGap = fontSize * 1.2;

    const startY = y - ((visible.length - 1) * lineGap) / 2;

    return `
      <text
        x="${x}"
        y="${startY}"
        fill="${color}"
       font-family="Tahoma, Arial, sans-serif"
        font-size="${fontSize}"
        font-weight="${weight}"
        text-anchor="middle">

        ${visible
          .map(
            (line, i) => `
          <tspan
            x="${x}"
            dy="${i === 0 ? 0 : lineGap}">
            ${escapeXML(line)}
          </tspan>
        `,
          )
          .join("")}

      </text>
    `;
  }

  // ĐỌC SỐ ĐIỆN THOẠI TỪ INDEXEDDB CỦA Cty.js
  function docSoDienThoaiCongTy() {
    return new Promise((resolve) => {
      if (!window.indexedDB) {
        resolve("");
        return;
      }

      const request = indexedDB.open("THONG_TIN_CONG_TY_DB", 2);

      request.onerror = () => resolve("");

      // Không tự tạo hoặc thay đổi cấu trúc database ở đây.
      request.onupgradeneeded = () => {
        request.transaction.abort();
      };

      request.onsuccess = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains("thongTinCongTy")) {
          db.close();
          resolve("");
          return;
        }

        try {
          const tx = db.transaction("thongTinCongTy", "readonly");
          const getRequest = tx.objectStore("thongTinCongTy").get("congTy");

          getRequest.onsuccess = () => {
            const phone = getRequest.result?.dienThoai || "";
            resolve(String(phone).trim());
          };

          getRequest.onerror = () => resolve("");
          tx.oncomplete = () => db.close();
          tx.onerror = () => {
            db.close();
            resolve("");
          };
          tx.onabort = () => {
            db.close();
            resolve("");
          };
        } catch (error) {
          db.close();
          resolve("");
        }
      };
    });
  }

  // TẠO SVG THEO MẪU XANH ĐẬM - TRẮNG HIỆN ĐẠI
  function makeSVG(includeImage, phone = "") {
    const title = $("tsProductTitle").value.trim() || "THÔNG SỐ SẢN PHẨM";
    const values = getTextValues();

    const titleH = 125;
    const tableRows = 6;
    const tableHeight = titleH + ROW_H * tableRows;
    const top = includeImage ? IMAGE_H : 0;
    const H = top + tableHeight + PAD * 2 + 110;

    const parts = [];

    parts.push(`
      <svg xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <defs>
          <linearGradient id="headGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#013f3c"/>
            <stop offset="100%" stop-color="#08736c"/>
          </linearGradient>
          <linearGradient id="labelGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#013f3c"/>
            <stop offset="100%" stop-color="#08635e"/>
          </linearGradient>
          <linearGradient id="pageGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#edf7f5"/>
          </linearGradient>
          <clipPath id="outerClip">
            <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="28"/>
          </clipPath>
          <clipPath id="photoClip">
            <rect x="0" y="0" width="${W}" height="${IMAGE_H}"/>
          </clipPath>
        </defs>

        <g clip-path="url(#outerClip)">
          <rect width="${W}" height="${H}" fill="url(#pageGradient)"/>
    `);

    // ẢNH SẢN PHẨM
    if (includeImage && selectedImageData) {
      parts.push(`
        <image x="0" y="0" width="${W}" height="${IMAGE_H}"
          href="${selectedImageData}" xlink:href="${selectedImageData}"
          preserveAspectRatio="xMidYMid slice" clip-path="url(#photoClip)"/>
        <rect x="0" y="0" width="${W}" height="${IMAGE_H}"
          fill="none" stroke="#02504c" stroke-width="6"/>
        ${
          phone
            ? `
          <rect x="48" y="${IMAGE_H - 112}" width="570" height="82"
            rx="41" fill="#e00016" stroke="#ffffff" stroke-width="5"/>
          <circle cx="94" cy="${IMAGE_H - 71}" r="30"
            fill="#ffffff" stroke="#ffcf32" stroke-width="5"/>
          <text x="94" y="${IMAGE_H - 57}" fill="#e00016"
            font-family="Arial, sans-serif" font-size="39"
            font-weight="bold" text-anchor="middle">☎</text>
          <text x="140" y="${IMAGE_H - 55}" fill="#ffffff"
            font-family="Arial, sans-serif" font-size="43"
            font-weight="bold" text-anchor="start"
            stroke="#a90010" stroke-width="1" paint-order="stroke fill">
            Hotline: ${escapeXML(phone)}
          </text>
        `
            : ""
        }
      `);
    }

    const tableX = PAD;
    const tableY = top + PAD;
    const tableW = W - PAD * 2;

    // Dải tiêu đề xanh, có biểu tượng bánh răng
    parts.push(`
      <rect x="${tableX + 38}" y="${tableY}" width="${tableW - 76}"
        height="${titleH}" rx="24" fill="url(#headGradient)"/>
      <path d="M ${tableX + 58} ${tableY + 20}
        L ${tableX + 120} ${tableY + 20}
        L ${tableX + 151} ${tableY + 62}
        L ${tableX + 120} ${tableY + 105}
        L ${tableX + 58} ${tableY + 105}
        L ${tableX + 27} ${tableY + 62} Z"
        fill="#013f3c" stroke="#6aa9a2" stroke-width="5"/>
      <text x="${tableX + 89}" y="${tableY + 79}" fill="#ffffff"
        font-family="Arial, sans-serif" font-size="57"
        font-weight="bold" text-anchor="middle">⚙</text>
      ${svgText(W / 2 + 30, tableY + 79, [title], 48, "#ffffff", "bold", 1)}
      <path d="M ${W - 105} ${tableY + 16} l -48 94 h 22 l 48 -94 Z"
        fill="#08736c"/>
      <path d="M ${W - 69} ${tableY + 16} l -48 94 h 22 l 48 -94 Z"
        fill="#b8dcd6"/>
    `);

    // Bo góc thật cho toàn bộ bảng: các ô nền cũng được cắt theo đường bo.
    parts.push(`
      <defs>
        <clipPath id="specTableClip">
          <rect x="${tableX}" y="${tableY + titleH}" width="${tableW}"
            height="${ROW_H * 6}" rx="18"/>
        </clipPath>
      </defs>
      <g clip-path="url(#specTableClip)">
    `);

    // Thứ tự và bố cục các hàng
    const rowLayout = [
      { type: "full", fields: [0] },
      { type: "full", fields: [1] },
      { type: "pair", fields: [2, 3] },
      { type: "pair", fields: [4, 5] },
      { type: "pair", fields: [6, 7] },
      { type: "pair", fields: [8, 9] },
    ];

    const col1 = Math.round(tableW * 0.295);
    const col2 = Math.round(tableW * 0.205);
    const col3 = Math.round(tableW * 0.295);
    const col4 = tableW - col1 - col2 - col3;
    const fullLabelW = col1;

    rowLayout.forEach((row, rowIndex) => {
      const y = tableY + titleH + rowIndex * ROW_H;
      const valueFill = rowIndex % 2 === 0 ? "#ffffff" : "#f2f8f7";

      if (row.type === "full") {
        const item = values[row.fields[0]];
        const labelText = `${item.icon}  ${item.label}`;
        const valueLines = wrapText(item.value, 42);

        parts.push(`
          <rect x="${tableX}" y="${y}" width="${fullLabelW}" height="${ROW_H}"
            fill="url(#labelGradient)"/>
          <rect x="${tableX + fullLabelW}" y="${y}"
            width="${tableW - fullLabelW}" height="${ROW_H}" fill="${valueFill}"/>
          <line x1="${tableX}" y1="${y + ROW_H}" x2="${tableX + tableW}"
            y2="${y + ROW_H}" stroke="#02504c" stroke-width="2"/>
          <line x1="${tableX + fullLabelW}" y1="${y}"
            x2="${tableX + fullLabelW}" y2="${y + ROW_H}"
            stroke="#02504c" stroke-width="2"/>
          ${svgText(tableX + fullLabelW / 2, y + 57, [labelText], 28, "#ffffff", "bold", 1)}
          ${svgText(
            tableX + fullLabelW + (tableW - fullLabelW) / 2,
            y + 55,
            valueLines,
            39,
            "#102f4d",
            "bold",
            2,
          )}
        `);
      } else {
        const first = values[row.fields[0]];
        const second = values[row.fields[1]];
        const x1 = tableX;
        const x2 = x1 + col1;
        const x3 = x2 + col2;
        const x4 = x3 + col3;

        parts.push(`
          <rect x="${x1}" y="${y}" width="${col1}" height="${ROW_H}"
            fill="url(#labelGradient)"/>
          <rect x="${x2}" y="${y}" width="${col2}" height="${ROW_H}"
            fill="${valueFill}"/>
          <rect x="${x3}" y="${y}" width="${col3}" height="${ROW_H}"
            fill="url(#labelGradient)"/>
          <rect x="${x4}" y="${y}" width="${col4}" height="${ROW_H}"
            fill="${valueFill}"/>
          <line x1="${tableX}" y1="${y + ROW_H}" x2="${tableX + tableW}"
            y2="${y + ROW_H}" stroke="#02504c" stroke-width="2"/>
          <line x1="${x2}" y1="${y}" x2="${x2}" y2="${y + ROW_H}"
            stroke="#02504c" stroke-width="2"/>
          <line x1="${x3}" y1="${y}" x2="${x3}" y2="${y + ROW_H}"
            stroke="#02504c" stroke-width="2"/>
          <line x1="${x4}" y1="${y}" x2="${x4}" y2="${y + ROW_H}"
            stroke="#02504c" stroke-width="2"/>
          ${svgText(
            x1 + col1 / 2,
            y + 57,
            [first.icon + "  " + first.label],
            27,
            "#ffffff",
            "bold",
            1,
          )}
          ${svgText(
            x2 + col2 / 2,
            y + 55,
            wrapText(first.value, 13),
            37,
            "#102f4d",
            "bold",
            2,
          )}
          ${svgText(
            x3 + col3 / 2,
            y + 57,
            [second.icon + "  " + second.label],
            27,
            "#ffffff",
            "bold",
            1,
          )}
          ${svgText(
            x4 + col4 / 2,
            y + 55,
            wrapText(second.value, 13),
            37,
            "#102f4d",
            "bold",
            2,
          )}
        `);
      }
    });

    // Kết thúc vùng cắt bo góc của bảng.
    parts.push(`</g>`);

    // Viền ngoài và chân trang trang trí
    const tableBottom = tableY + titleH + ROW_H * tableRows;
    parts.push(`
        <rect x="${tableX}" y="${tableY + titleH}"
          width="${tableW}" height="${ROW_H * tableRows}"
          rx="18" fill="none" stroke="#02504c" stroke-width="5"/>
        <path d="M 0 ${H - 90} Q ${W * 0.5} ${H - 15} ${W} ${H - 90}
          L ${W} ${H} L 0 ${H} Z" fill="#dcefeb" opacity=".8"/>
        <path d="M 0 ${H - 48} Q ${W * 0.5} ${H + 5} ${W} ${H - 48}
          L ${W} ${H} L 0 ${H} Z" fill="#02504c" opacity=".9"/>
        </g>
        <rect x="2" y="2" width="${W - 4}" height="${H - 4}"
          rx="28" fill="none" stroke="#02504c" stroke-width="6"/>
      </svg>
    `);

    return { svg: parts.join(""), width: W, height: H };
  }

  // XUẤT PNG ĐỘ PHÂN GIẢI CAO
  async function exportPNG(includeImage) {
    const title = $("tsProductTitle").value.trim();
    const values = getTextValues();

    const hasValue = values.some((item) => item.value !== "");

    if (includeImage && !selectedImageData) {
      alert("Bạn cần chọn ảnh sản phẩm trước khi xuất.");
      return;
    }

    if (!title && !hasValue) {
      alert("Vui lòng nhập tên sản phẩm hoặc ít nhất một thông số.");
      return;
    }

    // Hotline chỉ được ghép lên ảnh sản phẩm, không chèn vào bảng thông số.
    const phone = includeImage ? await docSoDienThoaiCongTy() : "";

    const { svg, width, height } = makeSVG(includeImage, phone);

    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });

    const svgURL = URL.createObjectURL(svgBlob);

    try {
      const img = new Image();

      await new Promise((resolve, reject) => {
        img.onload = resolve;

        img.onerror = () => {
          reject(new Error("Không thể dựng ảnh SVG."));
        };

        img.src = svgURL;
      });

      const canvas = document.createElement("canvas");

      canvas.width = width * SCALE;
      canvas.height = height * SCALE;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Trình duyệt không hỗ trợ xuất ảnh.");
      }

      ctx.fillStyle = "#ffffff";

      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const pngBlob = await new Promise((resolve) => {
        canvas.toBlob(resolve, "image/png");
      });

      if (!pngBlob) {
        throw new Error("Không thể tạo file PNG.");
      }

      const url = URL.createObjectURL(pngBlob);

      const link = document.createElement("a");

      link.href = url;

      const safeTitle = (title || "thong-so-san-pham")
        .replace(/[\\/:*?"<>|]/g, "-")
        .trim();

      link.download = includeImage
        ? `${safeTitle}-san-pham.png`
        : `${safeTitle}-bang-thong-so.png`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 3000);
    } catch (error) {
      console.error(error);

      alert("Xuất ảnh không thành công: " + error.message);
    } finally {
      URL.revokeObjectURL(svgURL);
    }
  }

  // NÚT XUẤT ẢNH SẢN PHẨM + BẢNG
  $("tsExportFull").addEventListener("click", () => {
    exportPNG(true);
  });

  // NÚT CHỈ XUẤT BẢNG THÔNG SỐ
  $("tsExportTable").addEventListener("click", () => {
    exportPNG(false);
  });
});
