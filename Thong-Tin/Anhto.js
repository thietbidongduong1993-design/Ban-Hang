/* =========================================================
   ANH TO - THIET KE ANH QUANG CAO
   Dat file: Thong-Tin/Anhto.js

   Goi tu HTML:
   <button type="button" id="btnAnhDep">Ảnh Web</button>

   Doc thong tin cong ty tu IndexedDB:
   DB: THONG_TIN_CONG_TY_DB
   Store: thongTinCongTy
   Record id: congTy
   Fields: tenCongTy, dienThoai

   Khong luu anh vao IndexedDB/localStorage.
   Anh chi duoc tai xuong thiet bi khi bam "Luu anh vao thiet bi".
   ========================================================= */
(() => {
  "use strict";

  if (window.__ANH_TO_INIT__) return;
  window.__ANH_TO_INIT__ = true;

  const DB_NAME = "THONG_TIN_CONG_TY_DB";
  const STORE_NAME = "thongTinCongTy";
  const COMPANY_ID = "congTy";
  // Ti le doc 4:5: rong 1080px, cao 1350px; hien thi full ngang dien thoai.
  const W = 1080;
  const H = 1350;
  const FOOTER_Y = 1130;

  const css = `
  #anhToOverlay{position:fixed;inset:0;z-index:999999;background:rgba(12,18,24,.82);
    display:flex;align-items:center;justify-content:center;padding:12px;font-family:Arial,sans-serif}
  #anhToPanel{width:min(1180px,100%);max-height:96vh;overflow:auto;background:#f2f4f6;
    border-radius:15px;box-shadow:0 18px 60px #0008;color:#20252a}
  #anhToHead{display:flex;align-items:center;justify-content:space-between;gap:12px;
    padding:13px 16px;background:#fff;border-radius:15px 15px 0 0}
  #anhToHead strong{font-size:17px}
  #anhToClose{border:0;background:#e9edf0;border-radius:9px;padding:9px 14px;font-size:14px;font-weight:700;cursor:pointer}
  #anhToBody{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:14px;padding:14px}
  #anhToPreviewWrap{min-width:0;background:#d9dee2;border-radius:10px;padding:7px;align-self:start}
  #anhToCanvas{display:block;width:100%;height:auto;border-radius:5px;background:#777;touch-action:none}
  #anhToHint{text-align:center;font-size:12px;color:#59636b;padding:7px 2px 1px}
  #anhToControls{background:#fff;border-radius:10px;padding:14px}
  #anhToControls label{display:block;font-weight:700;font-size:13px;margin:0 0 6px}
  #anhToControls input[type=text]{width:100%;box-sizing:border-box;border:1px solid #cfd5da;
    border-radius:8px;padding:11px;font-size:14px;margin-bottom:13px;outline-color:#f47718}
  #anhToControls input[type=file]{display:none}
  .anhToBtn{display:block;width:100%;border:0;border-radius:9px;padding:12px 10px;margin:0 0 9px;
    background:#f47718;color:#fff;font-size:14px;font-weight:800;cursor:pointer}
  .anhToBtn.dark{background:#343d45}.anhToBtn.light{background:#e9edf0;color:#28313a}
  #anhToStatus{font-size:12px;line-height:1.5;color:#64707a;margin-top:9px}
  #anhToZoom{width:100%;accent-color:#f47718;margin:3px 0 15px}
  @media(max-width:760px){
    #anhToOverlay{padding:0;align-items:flex-start}
    #anhToPanel{width:100%;max-height:100vh;height:100vh;border-radius:0;overflow:auto}
    #anhToHead{position:sticky;top:0;z-index:2;padding:11px 12px}
    #anhToHead strong{font-size:15px}
    #anhToBody{display:flex;flex-direction:column;padding:8px;gap:9px}
    #anhToPreviewWrap{padding:4px}
    #anhToControls{padding:12px}
    #anhToCanvas{width:100%}
  }`;

  function addStyle() {
    if (document.getElementById("anhToStyle")) return;
    const style = document.createElement("style");
    style.id = "anhToStyle";
    style.textContent = css;
    document.head.appendChild(style);
  }

  function openCompanyDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("Trình duyệt không hỗ trợ IndexedDB."));
        return;
      }
      // Không chỉ định version để dùng đúng phiên bản DB đang có.
      const req = indexedDB.open(DB_NAME);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () =>
        reject(req.error || new Error("Không mở được dữ liệu công ty."));
    });
  }

  async function readCompany() {
    const db = await openCompanyDB();
    try {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        throw new Error(
          "Không tìm thấy kho thông tin công ty trong IndexedDB.",
        );
      }
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(COMPANY_ID);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () =>
          reject(req.error || new Error("Không đọc được thông tin công ty."));
      });
    } finally {
      db.close();
    }
  }

  function fitText(ctx, text, maxWidth, initialSize, minSize, weight = 800) {
    let size = initialSize;
    do {
      ctx.font = `${weight} ${size}px Times New Roman, serif`;
      if (ctx.measureText(text).width <= maxWidth || size <= minSize) break;
      size -= 1;
    } while (size > minSize);
    return size;
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function showEditor() {
    if (document.getElementById("anhToOverlay")) return;

    addStyle();

    const overlay = document.createElement("div");
    overlay.id = "anhToOverlay";
    overlay.innerHTML = `
      <section id="anhToPanel" role="dialog" aria-modal="true" aria-label="Thiết kế ảnh quảng cáo">
        <header id="anhToHead">
          <strong>THIẾT KẾ ẢNH QUẢNG CÁO</strong>
          <button type="button" id="anhToClose">ĐÓNG FORM ✕</button>
        </header>
        <div id="anhToBody">
          <div id="anhToPreviewWrap">
            <canvas id="anhToCanvas" width="${W}" height="${H}"></canvas>
            <div id="anhToHint">1 ảnh: tự căn khung. 2 ảnh: xếp trên - dưới. 4 ảnh: chia đều 4 ô.</div>
          </div>
          <aside id="anhToControls">
            <label for="anhToProductTitle">Tên sản phẩm (tự nhập)</label>
            <input id="anhToProductTitle" type="text" value="GIÀN GIÁO KẼM 1.7M CÓ ĐẦU NỐI" maxlength="90">
            <label for="anhToFile">Ảnh sản phẩm từ thiết bị</label>
            <input id="anhToFile" type="file" accept="image/*">
            <button type="button" class="anhToBtn" id="anhToChoose">＋ TẢI 1 ẢNH</button>
            <input id="anhToMultiFile" type="file" accept="image/*" multiple style="display:none">
            <button type="button" class="anhToBtn light" id="anhToChoose2">＋ CHỌN 2 ẢNH (TRÊN - DƯỚI)</button>
            <button type="button" class="anhToBtn light" id="anhToChoose4">＋ CHỌN 4 ẢNH (CHIA ĐỀU)</button>
            <label for="anhToZoom">Phóng to / thu nhỏ ảnh</label>
            <input id="anhToZoom" type="range" min="100" max="250" value="100">
            <button type="button" class="anhToBtn" id="anhToSave">↓ LƯU ẢNH VÀO THIẾT BỊ</button>
            <button type="button" class="anhToBtn light" id="anhToClose2">ĐÓNG FORM</button>
            <div id="anhToStatus">Tên công ty và số điện thoại được lấy từ IndexedDB. Ảnh không được lưu trong trình duyệt.</div>
          </aside>
        </div>
      </section>`;
    document.body.appendChild(overlay);

    const canvas = overlay.querySelector("#anhToCanvas");
    const ctx = canvas.getContext("2d");
    const titleInput = overlay.querySelector("#anhToProductTitle");
    const fileInput = overlay.querySelector("#anhToFile");
    const multiFileInput = overlay.querySelector("#anhToMultiFile");
    const zoomInput = overlay.querySelector("#anhToZoom");
    const status = overlay.querySelector("#anhToStatus");

    let productImage = null;
    let productImages = [];
    let multiImageMode = 0;
    let companyName = "CÔNG TY CỔ PHẦN THIẾT BỊ XÂY DỰNG ĐÔNG DƯƠNG";
    let phone = "0982.158.700";
    let zoom = 1;
    let offsetX = 0;
    let offsetY = 0;
    let drag = null;

    function imageGeometry() {
      if (!productImage) return null;
      const areaW = W;
      const areaH = FOOTER_Y;
      const cover = Math.max(
        areaW / productImage.width,
        areaH / productImage.height,
      );
      const scale = cover * zoom;
      const dw = productImage.width * scale;
      const dh = productImage.height * scale;
      const minX = Math.min(0, areaW - dw);
      const minY = Math.min(0, areaH - dh);
      offsetX = Math.max(minX, Math.min(0, offsetX));
      offsetY = Math.max(minY, Math.min(0, offsetY));
      return { x: offsetX, y: offsetY, w: dw, h: dh };
    }

    function drawCoverInCell(img, x, y, cellW, cellH) {
      if (!img) return;
      const scale = Math.max(cellW / img.width, cellH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = x + (cellW - dw) / 2;
      const dy = y + (cellH - dh) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, cellW, cellH);
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Anh san pham: cover, giu nguyen ti le, cat phan thua thay vi lam meo.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, FOOTER_Y);
      ctx.clip();
      if (multiImageMode === 2 && productImages.length === 2) {
        const cellH = FOOTER_Y / 2;
        drawCoverInCell(productImages[0], 0, 0, W, cellH);
        drawCoverInCell(productImages[1], 0, cellH, W, cellH);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, cellH);
        ctx.lineTo(W, cellH);
        ctx.stroke();
      } else if (multiImageMode === 4 && productImages.length === 4) {
        const cellW = W / 2;
        const cellH = FOOTER_Y / 2;
        drawCoverInCell(productImages[0], 0, 0, cellW, cellH);
        drawCoverInCell(productImages[1], cellW, 0, cellW, cellH);
        drawCoverInCell(productImages[2], 0, cellH, cellW, cellH);
        drawCoverInCell(productImages[3], cellW, cellH, cellW, cellH);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cellW, 0);
        ctx.lineTo(cellW, FOOTER_Y);
        ctx.moveTo(0, cellH);
        ctx.lineTo(W, cellH);
        ctx.stroke();
      } else if (productImage) {
        const g = imageGeometry();
        ctx.drawImage(productImage, g.x, g.y, g.w, g.h);
      } else {
        const grad = ctx.createLinearGradient(0, 0, W, FOOTER_Y);
        grad.addColorStop(0, "#b8b5ae");
        grad.addColorStop(1, "#5e6265");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, FOOTER_Y);
        ctx.fillStyle = "rgba(0,0,0,.25)";
        ctx.fillRect(0, 0, W, FOOTER_Y);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.font = "bold 42px Times New Roman";
        ctx.fillText("BẤM TẢI ẢNH ĐỂ CHỌN SẢN PHẨM", W / 2, FOOTER_Y / 2);
      }
      ctx.restore();

      // Tieu de nho gon o goc tren ben phai.
      ctx.save();
      ctx.fillStyle = "#075b55";
      ctx.beginPath();
      ctx.moveTo(600, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, 105);
      ctx.lineTo(690, 105);
      ctx.quadraticCurveTo(630, 90, 600, 0);
      ctx.fill();
      const title = titleInput.value.trim() || "TÊN SẢN PHẨM";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      fitText(ctx, title, 420, 31, 18, 800);
      ctx.fillStyle = "#fff";
      ctx.fillText(title, 1045, 52, 420);
      ctx.restore();

      // Chan trang duy nhat: mot nen cam, khong ve lap nen xanh ben duoi.
      ctx.save();
      const footerGrad = ctx.createLinearGradient(0, 1125, 0, H);
      footerGrad.addColorStop(0, "#075b55");
      footerGrad.addColorStop(1, "#075b55");
      ctx.fillStyle = footerGrad;
      ctx.beginPath();
      ctx.moveTo(0, 1125);
      ctx.quadraticCurveTo(220, 1098, 390, 1135);
      ctx.lineTo(W, 1135);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";

      // Ten cong ty o dong tren.
      const company = (companyName || "CÔNG TY").toLocaleUpperCase("vi-VN");
      ctx.textAlign = "center";
      fitText(ctx, company, 990, 42, 23, 900);
      ctx.fillText(company, W / 2, 1190, 990);

      // Bieu tuong dien thoai don gian, dung chieu.
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '900 112px "Times New Roman", serif';
      ctx.fillText("☎", 205, 1295);

      // Chu HOTLINE va so dien thoai tren cung mot dong ro rang.
      ctx.textAlign = "left";
      ctx.font = "900 32px Times New Roman, serif";
      ctx.fillText("HOTLINE", 330, 1278);
      const phoneText = phone || "";
      fitText(ctx, phoneText, 620, 58, 35, 900);
      ctx.fillText(phoneText, 330, 1320, 620);
      ctx.restore();
    }

    function close() {
      overlay.remove();
    }

    overlay.querySelector("#anhToClose").addEventListener("click", close);
    overlay.querySelector("#anhToClose2").addEventListener("click", close);
    overlay.querySelector("#anhToChoose").addEventListener("click", () => {
      multiImageMode = 0;
      productImages.forEach((item) => URL.revokeObjectURL(item.__objectUrl));
      productImages = [];
      fileInput.click();
    });
    overlay.querySelector("#anhToChoose2").addEventListener("click", () => {
      multiImageMode = 2;
      multiFileInput.dataset.requiredCount = "2";
      multiFileInput.value = "";
      multiFileInput.click();
    });
    overlay.querySelector("#anhToChoose4").addEventListener("click", () => {
      multiImageMode = 4;
      multiFileInput.dataset.requiredCount = "4";
      multiFileInput.value = "";
      multiFileInput.click();
    });
    titleInput.addEventListener("input", draw);

    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        status.textContent = "Vui lòng chọn tệp hình ảnh.";
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        productImages.forEach((item) => URL.revokeObjectURL(item.__objectUrl));
        productImages = [];
        multiImageMode = 0;
        if (productImage && productImage.__objectUrl)
          URL.revokeObjectURL(productImage.__objectUrl);
        productImage = img;
        productImage.__objectUrl = url;
        zoom = 1;
        offsetX = 0;
        offsetY = 0;
        zoomInput.value = "100";
        status.textContent =
          "Đã tải ảnh. Ảnh tự căn vừa khung, không bị kéo méo.";
        draw();
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        status.textContent = "Không đọc được ảnh này. Bạn hãy chọn ảnh khác.";
      };
      img.src = url;
    });

    multiFileInput.addEventListener("change", async () => {
      const requiredCount = Number(multiFileInput.dataset.requiredCount || 0);
      const files = Array.from(multiFileInput.files || []);
      if (files.length !== requiredCount) {
        status.textContent = `Bạn cần chọn đúng ${requiredCount} ảnh. Vui lòng chọn lại.`;
        multiFileInput.value = "";
        return;
      }
      if (files.some((file) => !file.type.startsWith("image/"))) {
        status.textContent = "Vui lòng chỉ chọn tệp hình ảnh.";
        multiFileInput.value = "";
        return;
      }

      const loaded = await Promise.all(
        files
          .map(
            (file) =>
              new Promise((resolve, reject) => {
                const url = URL.createObjectURL(file);
                const img = new Image();
                img.onload = () => {
                  img.__objectUrl = url;
                  resolve(img);
                };
                img.onerror = () => {
                  URL.revokeObjectURL(url);
                  reject(
                    new Error("Không đọc được một trong các ảnh đã chọn."),
                  );
                };
                img.src = url;
              }),
          )
          .map((promise) => promise.catch((error) => ({ __loadError: error }))),
      );

      const failed = loaded.find((item) => item && item.__loadError);
      if (failed) {
        status.textContent = failed.__loadError.message;
        return;
      }
      productImages.forEach((item) => URL.revokeObjectURL(item.__objectUrl));
      productImages = loaded;
      productImage = null;
      zoom = 1;
      offsetX = 0;
      offsetY = 0;
      zoomInput.value = "100";
      status.textContent =
        requiredCount === 2
          ? "Đã tải 2 ảnh. Hai ảnh được xếp trên và dưới."
          : "Đã tải 4 ảnh. Bốn ảnh được chia đều thành 4 ô.";
      draw();
    });

    zoomInput.addEventListener("input", () => {
      zoom = Number(zoomInput.value) / 100;
      draw();
    });

    // Keo anh de can chinh vung crop tren ca man hinh cam ung va may tinh.
    canvas.addEventListener("pointerdown", (e) => {
      if (!productImage) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag || !productImage) return;
      const rect = canvas.getBoundingClientRect();
      const factor = W / rect.width;
      offsetX = drag.ox + (e.clientX - drag.x) * factor;
      offsetY = drag.oy + (e.clientY - drag.y) * factor;
      draw();
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) =>
      canvas.addEventListener(name, () => {
        drag = null;
      }),
    );

    overlay.querySelector("#anhToSave").addEventListener("click", () => {
      const hasImages = multiImageMode
        ? productImages.length === multiImageMode
        : !!productImage;
      if (!hasImages) {
        status.textContent = "Bạn hãy tải ảnh sản phẩm lên trước khi lưu.";
        return;
      }
      draw();
      canvas.toBlob((blob) => {
        if (!blob) {
          status.textContent = "Không tạo được ảnh. Vui lòng thử lại.";
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "Anh-quang-cao-Dong-Duong.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        status.textContent =
          "Đã tạo lệnh tải ảnh PNG về thiết bị. Ảnh không được lưu trong trình duyệt.";
      }, "image/png");
    });

    // Nap thong tin cong ty tu dung IndexedDB ma file Cty.js dang su dung.
    readCompany()
      .then((data) => {
        if (data) {
          companyName = data.tenCongTy || companyName;
          phone = data.dienThoai || phone;
          status.textContent =
            "Đã lấy tên công ty và số điện thoại từ IndexedDB.";
        } else {
          status.textContent =
            "Chưa có bản ghi công ty trong IndexedDB. Đang hiển thị thông tin mẫu.";
        }
        draw();
      })
      .catch((err) => {
        console.warn("Anhto.js - không đọc được IndexedDB:", err);
        status.textContent =
          "Không đọc được IndexedDB: " +
          err.message +
          " (đang hiển thị thông tin mẫu).";
        draw();
      });

    draw();
  }

  // Bat su kien cho nut goi tu HTML, ke ca nut duoc tao sau khi tai trang.
  document.addEventListener("click", (event) => {
    const button = event.target.closest("#btnAnhDep");
    if (button) {
      event.preventDefault();
      showEditor();
    }
  });
})();
