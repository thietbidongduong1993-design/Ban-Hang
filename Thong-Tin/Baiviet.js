/* =========================================================
   BAIVIET.JS - FORM QUẢN LÝ NỘI DUNG BÀI VIẾT
   Dùng cho: Khach-Hang/khachhang.html
   Cấu trúc: Khach-Hang và Thong-Tin nằm cùng cấp.

   Gọi file:
   <script src="../Thong-Tin/Baiviet.js"></script>

   Nút mở form:
   <button type="button" id="btnNoiDung">NỘI DUNG</button>

   Hoặc gọi trực tiếp:
   moFormNoiDungBaiViet();

   Dữ liệu được lưu trong IndexedDB của trình duyệt.
   ========================================================= */

(() => {
  "use strict";

  const DB_NAME = "QUAN_LY_NOI_DUNG_BAI_VIET_DB";
  const DB_VERSION = 1;
  const STORE_NAME = "baiViet";
  const ROOT_ID = "bv-app-root";
  let dbPromise;

  const css = `
    #${ROOT_ID}, #${ROOT_ID} * { box-sizing: border-box; }
    #${ROOT_ID} {
      position: fixed; inset: 0; z-index: 999999;
      display: none; align-items: center; justify-content: center;
      padding: 18px; background: rgba(13, 25, 18, .62);
      backdrop-filter: blur(5px);
      font-family: Arial, Helvetica, sans-serif; color: #1d2b22;
    }
    #${ROOT_ID}.bv-show { display: flex; }
    #${ROOT_ID} .bv-panel {
      width: min(100%, 980px); max-height: 94vh; overflow: hidden;
      display: flex; flex-direction: column; background: #f7f9f6;
      border: 1px solid rgba(255,255,255,.6); border-radius: 18px;
      box-shadow: 0 24px 80px rgba(0,0,0,.32);
    }
    #${ROOT_ID} .bv-header {
      position: relative; padding: 16px 24px 14px;
      color: #fff; background: linear-gradient(125deg,#203f2c,#426c38);
    }
    #${ROOT_ID} .bv-eyebrow {
      margin: 0 0 6px; font-size: 11px; letter-spacing: 2px;
      font-weight: 700; opacity: .78; text-transform: uppercase;
    }
    #${ROOT_ID} .bv-heading {
      margin: 0; font-family: Georgia, "Times New Roman", serif;
      font-size: clamp(19px,2.8vw,25px); line-height: 1.2;
      font-weight: 700; letter-spacing: .2px;
    }
    #${ROOT_ID} .bv-subtitle {
      margin: 5px 0 0; color: rgba(255,255,255,.82); font-size: 12px;
    }
    #${ROOT_ID} .bv-close-x {
      position: absolute; right: 17px; top: 15px; width: 36px; height: 36px;
      border: 1px solid rgba(255,255,255,.35); border-radius: 50%;
      background: rgba(255,255,255,.12); color: #fff; font-size: 22px;
      line-height: 1; cursor: pointer;
    }
    #${ROOT_ID} .bv-body { padding: 20px 24px 12px; overflow: auto; }
    #${ROOT_ID} .bv-search-card {
      display: grid; grid-template-columns: minmax(120px, .7fr) minmax(0, 1.7fr) auto;
      gap: 12px; align-items: end; padding: 15px;
      background: #fff; border: 1px solid #e1e8df; border-radius: 12px;
    }
    #${ROOT_ID} .bv-field { min-width: 0; }
    #${ROOT_ID} .bv-label {
      display: block; margin: 0 0 7px; color: #425348;
      font-size: 12px; font-weight: 700; letter-spacing: .35px;
    }
    #${ROOT_ID} input, #${ROOT_ID} textarea {
      width: 100%; min-width: 0; border: 1px solid #d5ded3;
      border-radius: 8px; background: #fff; color: #1d2b22;
      font: 15px Arial, sans-serif; outline: none;
      transition: border-color .15s, box-shadow .15s;
    }
    #${ROOT_ID} input { height: 43px; padding: 0 12px; }
    #${ROOT_ID} textarea { padding: 13px 14px; line-height: 1.65; resize: vertical; }
    #${ROOT_ID} input:focus, #${ROOT_ID} textarea:focus {
      border-color: #54834b; box-shadow: 0 0 0 3px rgba(84,131,75,.13);
    }
    #${ROOT_ID} .bv-search-actions { display: flex; gap: 8px; }
    #${ROOT_ID} .bv-section {
      display: flex; align-items: center; justify-content: space-between;
      gap: 12px; margin: 19px 2px 10px;
    }
    #${ROOT_ID} .bv-section-title {
      margin: 0; color: #263d2b; font-size: 14px; font-weight: 800;
      letter-spacing: .45px;
    }
    #${ROOT_ID} .bv-number-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 10px; border-radius: 30px; background: #e8f0e5;
      color: #345b31; font-size: 12px; font-weight: 700;
    }
    #${ROOT_ID} .bv-section-main {
      display: flex; align-items: center; gap: 9px; min-width: 0;
    }
    #${ROOT_ID} .bv-image-box {
      position: relative;
      flex: 0 1 460px;
      width: 100%;
      max-width: 460px;
      min-width: 0;
      height: auto;
      min-height: 0;
      aspect-ratio: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      gap: 5px;
      padding: 7px;
      border: 1px dashed #aebfa9;
      border-radius: 10px;
      background: #fff;
      overflow: hidden;
      margin-left: auto;
      margin-right: auto;
    }
    /* Ảnh tự giữ tỷ lệ gốc; khung không ép ảnh về một tỷ lệ cố định */
    #${ROOT_ID} #bvImageInput { display: none !important; }
    #${ROOT_ID} .bv-image-preview {
      display: block;
      flex: 0 1 auto;
      width: 100%;
      height: auto;
      min-height: 0;
      max-width: 100%;
      max-height: 65vh;
      object-fit: contain;
      object-position: center;
      border-radius: 6px;
      background: #f3f6f1;
    }
    #${ROOT_ID} .bv-image-empty {
      display: flex;
      flex: 0 0 180px;
      width: 100%;
      height: 180px;
      min-height: 0;
      align-items: center;
      justify-content: center;
      color: transparent;
      font-size: 0;
      text-align: center;
      background: #f3f6f1;
      border: 0;
      border-radius: 6px;
    }
    #${ROOT_ID} .bv-watermark {
      position: absolute;
      z-index: 2;
      left: 12px;
      right: 12px;
      top: auto;
      bottom: 42px; /* Nằm phía trên các nút bên dưới ảnh */
      height: auto;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: flex-end;
      gap: 2px;
      padding: 0;
      text-align: left;
      pointer-events: none;
      color:"#073b70";
      text-shadow: 0 1px 3px rgba(255,255,255,.72), 0 0 2px rgba(255,255,255,.5);
      font-weight: 800;
      overflow: hidden;
    }
    
#${ROOT_ID} .bv-watermark-company {
  max-width: 100%;
  font-family: "Times New Roman", serif;
  font-size: clamp(16px, 3.5vw, 28px);
  line-height: 1.25;
  text-align: left;
  overflow-wrap: anywhere;
}
#${ROOT_ID} .bv-watermark-phone {
  font-family: "Times New Roman", serif;
  font-size: clamp(15px, 3vw, 22px);
  line-height: 1.2;
  text-align: left;
}
   
    /* Thuộc tính hidden phải luôn được tôn trọng, tránh hiện chữ ảnh lỗi khi chưa tải ảnh */
    #${ROOT_ID} [hidden] { display: none !important; }
    #${ROOT_ID} .bv-image-button {
      width: 100%; min-height: 24px; padding: 2px 6px;
      border: 0; border-radius: 6px; background: #e7eee4;
      color: #315536; font-size: 14px; font-weight: 700; cursor: pointer;
    margin-top: auto;
      }
    #${ROOT_ID} .bv-image-remove {
      border: 0; background: transparent; color: #a33;
      font-size: 11px; cursor: pointer; padding: 0;
    }
    #${ROOT_ID} .bv-editor {
      padding: 16px; background: #fff; border: 1px solid #e1e8df;
      border-radius: 12px;
    }
    #${ROOT_ID} #bvTitle { font-weight: 600; }
    #${ROOT_ID} #bvContent { min-height: 280px; margin-top: 13px; }
    #${ROOT_ID} .bv-hint {
      display: flex; align-items: flex-start; gap: 8px;
      margin: 11px 2px 0; color: #748076; font-size: 12px; line-height: 1.5;
    }
    #${ROOT_ID} .bv-status {
      min-height: 22px; margin: 10px 2px 0; font-size: 13px;
      color: #376b35; font-weight: 600;
    }
    #${ROOT_ID} .bv-status.error { color: #b33a32; }
    #${ROOT_ID} .bv-footer {
      display: flex; justify-content: space-between; align-items: center;
      gap: 12px; padding: 14px 24px 20px; border-top: 1px solid #e4eae2;
      background: #f7f9f6;
    }
    #${ROOT_ID} .bv-footer-note { color: #7a857c; font-size: 11px; }
    #${ROOT_ID} .bv-buttons { display: flex; flex-wrap: wrap; gap: 9px; }
    #${ROOT_ID} .bv-btn {
      min-height: 43px; padding: 0 17px; border: 0; border-radius: 8px;
      font-size: 14px; font-weight: 700; cursor: pointer;
      transition: transform .12s, filter .12s; white-space: nowrap;
    }
    #${ROOT_ID} .bv-btn:hover { filter: brightness(.96); transform: translateY(-1px); }
    #${ROOT_ID} .bv-btn:active { transform: translateY(0); }
    #${ROOT_ID} .bv-primary { background: #315b32; color: #fff; }
    #${ROOT_ID} .bv-secondary { background: #e7eee4; color: #315536; }
    #${ROOT_ID} .bv-quiet { background: #edf0ed; color: #465249; }
    #${ROOT_ID} .bv-btn:disabled { opacity: .55; cursor: not-allowed; }
    /* Giữ phần thân form co giãn và cuộn được, không để nội dung đẩy form tràn màn hình */
    #${ROOT_ID} .bv-panel { min-height: 0; }
    #${ROOT_ID} .bv-header,
    #${ROOT_ID} .bv-footer { flex: 0 0 auto; }
    #${ROOT_ID} .bv-body {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
    }

    @media (max-width: 650px) {
      /* Form chiếm đúng vùng hiển thị điện thoại, không bị cắt ở phía trên/dưới */
      #${ROOT_ID} {
        padding: 0;
        align-items: stretch;
        justify-content: stretch;
        overflow: hidden;
      }
      #${ROOT_ID} .bv-panel {
        width: 100%;
        height: 100vh;
        max-height: 100vh;
        min-height: 0;
        border-radius: 0;
        display: flex;
        flex-direction: column;
      }
      @supports (height: 100dvh) {
        #${ROOT_ID} .bv-panel {
          height: 100dvh;
          max-height: 100dvh;
        }
      }
      #${ROOT_ID} .bv-header {
        padding: 12px 14px 10px;
        padding-top: max(12px, env(safe-area-inset-top));
      }
      #${ROOT_ID} .bv-heading { padding-right: 28px; font-size: 19px; }
      #${ROOT_ID} .bv-subtitle { font-size: 11px; }
      #${ROOT_ID} .bv-body {
        flex: 1 1 0;
        min-height: 0;
        padding: 12px 10px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      /* Điện thoại: số bài + hai nút thao tác nằm cùng hàng */
      #${ROOT_ID} .bv-search-card {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-template-rows: auto auto;
        gap: 9px;
        padding: 10px;
        align-items: end;
      }
      #${ROOT_ID} .bv-search-card > .bv-field:first-child {
        grid-column: 1;
        grid-row: 1;
      }
      #${ROOT_ID} .bv-search-card > .bv-field:nth-child(2) {
        grid-column: 1 / -1;
        grid-row: 2;
      }
      #${ROOT_ID} .bv-search-actions {
        grid-column: 2 / 4;
        grid-row: 1;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        min-width: 0;
      }
      #${ROOT_ID} .bv-search-actions .bv-btn {
        width: 100%;
        min-width: 0;
        padding-left: 4px;
        padding-right: 4px;
        font-size: 12px;
      }
      #${ROOT_ID} #bvNumber { padding: 0 8px; text-align: center; }
      #${ROOT_ID} .bv-section {
        align-items: stretch; flex-direction: column; gap: 9px;
      }
      #${ROOT_ID} .bv-section-main {
        width: 100%; min-width: 0; display: flex;
        flex-wrap: wrap; align-items: center; gap: 6px;
      }
      #${ROOT_ID} .bv-section-title { font-size: 12px; line-height: 1.35; }
      #${ROOT_ID} .bv-number-pill { font-size: 10px; padding: 5px 7px; }
      /* Điện thoại: khung tự theo tỷ lệ ảnh, không ép mọi ảnh thành khung dọc */
      #${ROOT_ID} .bv-image-box {
        flex: 0 1 auto;
        width: 100%;
        max-width: 460px;
        min-width: 0;
        height: auto;
        min-height: 0;
        aspect-ratio: auto;
        margin: 0 auto;
        padding: 7px;
        gap: 5px;
      }
      #${ROOT_ID} .bv-image-preview {
        flex: 0 1 auto;
        display: block;
        width: 100%;
        height: auto;
        min-width: 0;
        min-height: 0;
        max-width: 100%;
        max-height: 58vh;
        object-fit: contain;
        object-position: center;
        border-radius: 6px;
      }
      #${ROOT_ID} .bv-image-empty {
        flex: 1 1 auto;
        width: 100%;
        height: auto;
        min-width: 0;
        min-height: 0;
        max-width: 100%;
        max-height: calc(100% - 29px);
        object-fit: contain;
        object-position: center;
        border-radius: 6px;
      }
      #${ROOT_ID} .bv-image-empty {
        color: transparent;
        font-size: 0;
        line-height: 1;
        background: #f3f6f1;
        border: 0;
      }
      #${ROOT_ID} .bv-watermark {
        top: auto;
        bottom: 38px;
        height: auto;
        left: 10px;
        right: 10px;
        align-items: flex-start;
        justify-content: flex-end;
        text-align: left;
      }
      #${ROOT_ID} .bv-watermark-company { font-size: clamp(16px, 5vw, 25px); }
      #${ROOT_ID} .bv-watermark-phone { font-size: clamp(15px, 4.2vw, 21px); }
      #${ROOT_ID} .bv-image-button {
        width: 100%; min-height: 21px; height: 21px;
        padding: 2px 5px; font-size: 10px; line-height: 1;
      }
      #${ROOT_ID} .bv-image-remove { font-size: 10px; }
      #${ROOT_ID} #bvContent {
        min-height: 180px;
        height: 32vh;
        max-height: 42vh;
      }
      #${ROOT_ID} .bv-footer {
        flex: 0 0 auto;
        padding: 9px 10px;
        padding-bottom: max(9px, env(safe-area-inset-bottom));
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
      }
      #${ROOT_ID} .bv-footer-note { text-align: center; }
      #${ROOT_ID} .bv-buttons {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 7px;
        width: 100%;
      }
      #${ROOT_ID} .bv-buttons .bv-primary { grid-column: 1 / -1; }
      #${ROOT_ID} .bv-btn {
        width: 100%;
        min-width: 0;
        min-height: 43px;
        padding: 6px 8px;
        white-space: normal;
        font-size: 13px;
      }
      #${ROOT_ID} .bv-image-button { font-size: 10px; }
    }
  `;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "soBai" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function getArticle(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const req = db
        .transaction(STORE_NAME, "readonly")
        .objectStore(STORE_NAME)
        .get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function putArticle(article) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(article);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  async function getAllArticles() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const req = db
        .transaction(STORE_NAME, "readonly")
        .objectStore(STORE_NAME)
        .getAll();
      req.onsuccess = () => {
        const rows = req.result || [];
        rows.sort((a, b) => Number(a.soBai) - Number(b.soBai));
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function getNextArticleNumber() {
    const articles = await getAllArticles();
    const maxNumber = articles.reduce((max, item) => {
      const value = Number.parseInt(item.soBai, 10);
      return Number.isFinite(value) && value > max ? value : max;
    }, 0);
    return String(maxNumber + 1).padStart(2, "0");
  }

  function normalizeNumber(value) {
    const n = Number.parseInt(String(value).trim(), 10);
    return Number.isInteger(n) && n > 0 ? String(n).padStart(2, "0") : "";
  }

  function buildForm() {
    if (document.getElementById(ROOT_ID)) return;

    const style = document.createElement("style");
    style.id = "bv-form-style";
    style.textContent = css;
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = ROOT_ID;
    root.innerHTML = `
      <section class="bv-panel" role="dialog" aria-modal="true" aria-labelledby="bvHeading">
        <header class="bv-header">
          <p class="bv-eyebrow">Thư viện nội dung • Quản lý bài đăng</p>
          <h2 class="bv-heading" id="bvHeading">NỘI DUNG BÀI VIẾT</h2>
          <p class="bv-subtitle">Soạn thảo, lưu trữ và sao chép nội dung bài viết của bạn.</p>
          <button type="button" class="bv-close-x" id="bvCloseX" aria-label="Đóng">×</button>
        </header>

        <main class="bv-body">
          <div class="bv-search-card">
            <div class="bv-field">
              <label class="bv-label" for="bvNumber">SỐ BÀI</label>
              <input id="bvNumber" type="text" value="01" readonly
                aria-label="Số bài viết tự động" style="background:#f1f5ef;color:#315536;font-weight:700;">
            </div>
            <div class="bv-field">
              <label class="bv-label" for="bvSearchHint">TÌM KIẾM BÀI ĐÃ LƯU</label>
              <select id="bvSearchHint" aria-label="Chọn tiêu đề bài viết đã lưu"
                style="height:43px;padding:0 12px;border:1px solid #d5ded3;border-radius:8px;background:#fff;color:#1d2b22;font:14px Arial,sans-serif;width:100%;">
                <option value="">Đang tải danh sách bài viết...</option>
              </select>
            </div>
            <div class="bv-search-actions">
              <button type="button" class="bv-btn bv-secondary" id="bvFind">TÌM BÀI</button>
              <button type="button" class="bv-btn bv-quiet" id="bvNew">BÀI MỚI</button>
            </div>
          </div>

          <div class="bv-section">
            <div class="bv-section-main">
              <h3 class="bv-section-title">THÔNG TIN BÀI VIẾT</h3>
              <span class="bv-number-pill" id="bvBadge">● BÀI 01</span>
            </div>
            <div class="bv-image-box">
              <div class="bv-image-empty" id="bvImageEmpty" aria-hidden="true"></div>
              <img class="bv-image-preview" id="bvImagePreview" alt="Ảnh bài viết" hidden>
              <div class="bv-watermark" id="bvWatermark" hidden>
                <span class="bv-watermark-company"></span>
                <span class="bv-watermark-phone"></span>
              </div>
              <input type="file" id="bvImageInput" accept="image/*" hidden>
              <button type="button" class="bv-image-button" id="bvImageChoose">＋ TẢI ẢNH</button>
              <button type="button" class="bv-image-remove" id="bvImageRemove" hidden>Xóa ảnh</button>
            </div>
          </div>

          <div class="bv-editor">
            <div class="bv-field">
              <label class="bv-label" for="bvTitle">TIÊU ĐỀ BÀI VIẾT</label>
              <input id="bvTitle" type="text" placeholder="Ví dụ: Giới thiệu doanh nghiệp">
            </div>
            <div class="bv-field">
              <label class="bv-label" for="bvContent" style="margin-top:15px">NỘI DUNG BÀI VIẾT</label>
              <textarea id="bvContent" placeholder="Nhập nội dung bài viết tại đây..."></textarea>
            </div>
          </div>

          <p class="bv-hint"><span>ⓘ</span><span>Nội dung được lưu trên trình duyệt.</span></p>
          <div class="bv-status" id="bvStatus" aria-live="polite"></div>
        </main>

        <footer class="bv-footer">
          <div class="bv-buttons">
            <button type="button" class="bv-btn bv-primary" id="bvSave">LƯU BÀI VIẾT</button>
            <button type="button" class="bv-btn bv-secondary" id="bvCopy">SAO CHÉP BÀI VIẾT</button>
            <button type="button" class="bv-btn bv-quiet" id="bvCopyImage">SAO CHÉP ẢNH CÓ CHỮ CHÌM</button>
            <button type="button" class="bv-btn bv-secondary" id="bvDownloadImage">TẢI ẢNH CÓ CHỮ CHÌM</button>
          </div>
        </footer>
      </section>
    `;
    document.body.appendChild(root);

    const $ = (selector) => root.querySelector(selector);
    const number = $("#bvNumber");
    const title = $("#bvTitle");
    const content = $("#bvContent");
    const status = $("#bvStatus");
    const badge = $("#bvBadge");
    const imageInput = $("#bvImageInput");
    const imagePreview = $("#bvImagePreview");
    const imageEmpty = $("#bvImageEmpty");
    const imageRemove = $("#bvImageRemove");
    const watermark = $("#bvWatermark");
    const watermarkCompany = watermark.querySelector(".bv-watermark-company");
    const watermarkPhone = watermark.querySelector(".bv-watermark-phone");
    let companyWatermarkData = { tenCongTy: "", dienThoai: "" };
    let selectedImageBlob = null;
    let imageObjectUrl = "";

    function showArticleImage(blob) {
      selectedImageBlob = blob || null;
      if (imageObjectUrl) {
        URL.revokeObjectURL(imageObjectUrl);
        imageObjectUrl = "";
      }
      if (selectedImageBlob instanceof Blob) {
        imageObjectUrl = URL.createObjectURL(selectedImageBlob);
        imagePreview.src = imageObjectUrl;
        imagePreview.hidden = false;
        imageEmpty.hidden = true;
        imageRemove.hidden = false;
        watermark.hidden = false;
      } else {
        imagePreview.removeAttribute("src");
        imagePreview.hidden = true;
        imageEmpty.hidden = false;
        imageRemove.hidden = true;
        watermark.hidden = true;
      }
    }

    $("#bvImageChoose").addEventListener("click", () => imageInput.click());
    imageInput.addEventListener("change", () => {
      const file = imageInput.files && imageInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setStatus("Vui lòng chọn một tệp hình ảnh.", true);
        imageInput.value = "";
        return;
      }
      showArticleImage(file);
      loadCompanyWatermarkData();
      setStatus(
        "Đã chọn ảnh. Chữ chìm sẽ được ghép khi sao chép hoặc tải ảnh xuống.",
      );
    });
    imageRemove.addEventListener("click", () => {
      showArticleImage(null);
      imageInput.value = "";
      setStatus("Đã bỏ ảnh khỏi bài viết. Bấm LƯU BÀI VIẾT để cập nhật.");
    });

    root._bvClearImage = () => {
      showArticleImage(null);
      imageInput.value = "";
    };

    function setStatus(message, error = false) {
      status.textContent = message;
      status.classList.toggle("error", error);
    }

    function currentNumber() {
      const id = normalizeNumber(number.value);
      if (id) number.value = id;
      badge.textContent = id ? `● BÀI ${id}` : "● CHƯA CHỌN BÀI";
      return id;
    }

    const savedList = $("#bvSearchHint");

    async function refreshArticleList(selectedId = "") {
      try {
        const articles = await getAllArticles();
        savedList.innerHTML = "";

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = articles.length
          ? `Chọn tiêu đề trong ${articles.length} bài đã lưu...`
          : "Chưa có bài viết nào được lưu";
        savedList.appendChild(placeholder);

        articles.forEach((article) => {
          const option = document.createElement("option");
          option.value = article.soBai;
          option.textContent = `Bài ${article.soBai} — ${article.tieuDe || "(Chưa có tiêu đề)"}`;
          savedList.appendChild(option);
        });

        if (selectedId) savedList.value = selectedId;
      } catch (err) {
        console.error(err);
        savedList.innerHTML =
          '<option value="">Không tải được danh sách bài viết</option>';
      }
    }

    async function findArticle() {
      // Nếu đã chọn một tiêu đề trong danh sách thì ưu tiên đúng bài đó.
      const selectedId = normalizeNumber(savedList.value);
      const id = selectedId;

      if (!id) {
        setStatus(
          "Hãy chọn tiêu đề bài viết trong danh sách trước khi bấm TÌM BÀI.",
          true,
        );
        savedList.focus();
        return;
      }

      try {
        const article = await getArticle(id);
        if (article) {
          number.value = String(Number(article.soBai));
          currentNumber();
          title.value = article.tieuDe || "";
          content.value = article.noiDung || "";
          showArticleImage(article.anh || null);
          imageInput.value = "";
          savedList.value = article.soBai;
          setStatus(
            `Đã mở Bài ${article.soBai}: ${article.tieuDe || "Chưa có tiêu đề"}.`,
          );
        } else {
          title.value = "";
          content.value = "";
          showArticleImage(null);
          imageInput.value = "";
          setStatus(
            `Chưa tìm thấy Bài ${id}. Bạn có thể tạo nội dung mới bằng nút BÀI MỚI.`,
          );
        }
      } catch (err) {
        console.error(err);
        setStatus("Không đọc được dữ liệu. Hãy thử lại.", true);
      }
    }

    $("#bvFind").addEventListener("click", findArticle);
    number.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        findArticle();
      }
    });
    savedList.addEventListener("focus", () =>
      refreshArticleList(savedList.value),
    );
    savedList.addEventListener("change", () => {
      const selected = normalizeNumber(savedList.value);
      if (selected) number.value = String(Number(selected));
      currentNumber();
    });

    $("#bvNew").addEventListener("click", async () => {
      number.value = await getNextArticleNumber();
      title.value = "";
      content.value = "";
      showArticleImage(null);
      imageInput.value = "";
      savedList.value = "";
      currentNumber();
      setStatus(
        `Đã tạo bài mới số ${number.value}. Nhập tiêu đề và nội dung rồi bấm Lưu.`,
      );
      title.focus();
    });

    $("#bvSave").addEventListener("click", async () => {
      const id = currentNumber();
      if (!id) {
        setStatus("Vui lòng nhập số bài viết hợp lệ.", true);
        number.focus();
        return;
      }
      if (!title.value.trim()) {
        setStatus("Bạn chưa nhập tiêu đề bài viết.", true);
        title.focus();
        return;
      }
      if (!content.value.trim()) {
        setStatus("Bạn chưa nhập nội dung bài viết.", true);
        content.focus();
        return;
      }
      try {
        // Nếu số bài đã tồn tại, hỏi trước khi ghi đè để tránh mất nội dung cũ.
        const existing = await getArticle(id);
        if (existing) {
          const ok = window.confirm(
            `Bài ${id} đã có nội dung được lưu. Bạn có muốn ghi đè bằng nội dung mới không?`,
          );
          if (!ok) {
            setStatus("Đã hủy thao tác ghi đè. Nội dung cũ được giữ nguyên.");
            return;
          }
        }

        await putArticle({
          soBai: id,
          tieuDe: title.value.trim(),
          noiDung: content.value,
          anh: selectedImageBlob || null,
          ngayCapNhat: new Date().toISOString(),
        });

        // Sau khi lưu thành công, tự chuyển sang số bài kế tiếp.
        const nextNumber = await getNextArticleNumber();
        number.value = nextNumber;
        title.value = "";
        content.value = "";
        showArticleImage(null);
        imageInput.value = "";
        currentNumber();
        savedList.value = "";
        await refreshArticleList();
        setStatus(`✓ Đã lưu Bài ${id}. Sẵn sàng soạn Bài ${nextNumber}.`);
        title.focus();
      } catch (err) {
        console.error(err);
        setStatus("Lưu không thành công. Vui lòng thử lại.", true);
      }
    });

    // Đọc tên công ty và số điện thoại từ IndexedDB do Cty.js quản lý.
    async function loadCompanyWatermarkData() {
      const DB_CTY = "THONG_TIN_CONG_TY_DB";
      const STORE_CTY = "thongTinCongTy";
      try {
        const db = await new Promise((resolve, reject) => {
          const req = indexedDB.open(DB_CTY, 2);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        try {
          if (!db.objectStoreNames.contains(STORE_CTY)) {
            throw new Error("Chưa có kho thông tin công ty");
          }
          const data = await new Promise((resolve, reject) => {
            const req = db
              .transaction(STORE_CTY, "readonly")
              .objectStore(STORE_CTY)
              .get("congTy");
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
          });
          companyWatermarkData = {
            tenCongTy: data?.tenCongTy || "",
            dienThoai: data?.dienThoai || "",
          };
        } finally {
          db.close();
        }
      } catch (error) {
        console.warn(
          "Không đọc được thông tin công ty để tạo chữ chìm:",
          error,
        );
        companyWatermarkData = { tenCongTy: "", dienThoai: "" };
      }
      watermarkCompany.textContent = companyWatermarkData.tenCongTy;
      watermarkPhone.textContent = companyWatermarkData.dienThoai
        ? "☎ Holine: " + companyWatermarkData.dienThoai
        : "";
      watermark.hidden =
        !selectedImageBlob ||
        (!companyWatermarkData.tenCongTy && !companyWatermarkData.dienThoai);
    }

    // Tạo ảnh đầu ra theo đúng tỷ lệ gốc; ảnh phủ kín khung, không crop, không méo.

    async function createWatermarkedImage(blob) {
      if (!blob) throw new Error("Chưa có ảnh để xuất");

      const bitmap = await createImageBitmap(blob);

      // Ảnh xuất ra dùng đúng tỷ lệ gốc, không chèn viền trắng và không crop.
      // Giới hạn cạnh dài tối đa 2400px để tránh tạo canvas quá lớn trên điện thoại.
      const maxOutputSide = 2400;
      const outputScale = Math.min(
        1,
        maxOutputSide / Math.max(bitmap.width, bitmap.height),
      );
      const outWidth = Math.max(1, Math.round(bitmap.width * outputScale));
      const outHeight = Math.max(1, Math.round(bitmap.height * outputScale));

      const canvas = document.createElement("canvas");
      canvas.width = outWidth;
      canvas.height = outHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Trình duyệt không tạo được ảnh");

      // Vẽ kín toàn bộ canvas theo đúng tỷ lệ ảnh gốc: không viền trắng, không cắt, không méo.
      ctx.drawImage(bitmap, 0, 0, outWidth, outHeight);

      bitmap.close && bitmap.close();

      // Chữ chìm khi xuất ảnh: đồng bộ vị trí góc dưới bên trái với khung xem trước.
      const company = companyWatermarkData.tenCongTy || "";
      const phone = companyWatermarkData.dienThoai
        ? "☎ Holine: " + companyWatermarkData.dienThoai
        : "";

      if (company || phone) {
        const marginX = Math.max(18, Math.round(outWidth * 0.03));
        const marginBottom = Math.max(22, Math.round(outHeight * 0.045));
        const maxTextWidth = Math.max(1, outWidth - marginX * 2);
        const fontSize = Math.max(
          18,
          Math.min(64, Math.round(outWidth * 0.035)),
        );
        const lineHeight = Math.round(fontSize * 1.22);
        const watermarkLines = [];

        ctx.save();
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#073b70";
        ctx.strokeStyle = "rgba(255,255,255,0.72)";
        ctx.lineWidth = Math.max(1, fontSize * 0.045);
        ctx.shadowColor = "rgba(255,255,255,0.72)";
        ctx.shadowBlur = Math.max(2, fontSize * 0.08);
        ctx.font = `800 ${fontSize}px "Times New Roman", serif`;

        // Tự xuống dòng tên công ty nếu dài, không làm chữ tràn khỏi ảnh.
        if (company) {
          const words = company.trim().split(/\s+/);
          let currentLine = "";
          for (const word of words) {
            const candidate = currentLine ? currentLine + " " + word : word;
            if (
              currentLine &&
              ctx.measureText(candidate).width > maxTextWidth
            ) {
              watermarkLines.push(currentLine);
              currentLine = word;
            } else {
              currentLine = candidate;
            }
          }
          if (currentLine) watermarkLines.push(currentLine);
        }
        if (phone) watermarkLines.push(phone);

        // Nếu tên/điện thoại quá dài, giảm cỡ chữ đồng đều để nằm gọn trong ảnh.
        let widest = Math.max(
          ...watermarkLines.map((line) => ctx.measureText(line).width),
        );
        if (widest > maxTextWidth) {
          const fitScale = maxTextWidth / widest;
          const fittedSize = Math.max(14, Math.floor(fontSize * fitScale));
          ctx.font = `800 ${fittedSize}px "Times New Roman", serif`;
        }

        const actualLineHeight = Math.round(
          parseFloat(ctx.font.match(/(\d+(?:\.\d+)?)px/)[1]) * 1.22,
        );
        let y = outHeight - marginBottom;
        for (let i = watermarkLines.length - 1; i >= 0; i--) {
          ctx.strokeText(watermarkLines[i], marginX, y);
          ctx.fillText(watermarkLines[i], marginX, y);
          y -= actualLineHeight;
        }
        ctx.restore();
      }

      return await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) =>
            result
              ? resolve(result)
              : reject(new Error("Không xuất được ảnh PNG")),
          "image/png",
        );
      });
    }

    // Chuyển ảnh bất kỳ sang PNG để tương thích với Clipboard API trên trình duyệt hỗ trợ.
    async function imageBlobToPng(blob) {
      if (!blob) return null;
      if (blob.type === "image/png") return blob;
      if (typeof createImageBitmap === "function") {
        const bitmap = await createImageBitmap(blob);
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext("2d").drawImage(bitmap, 0, 0);
        bitmap.close && bitmap.close();
        return await new Promise((resolve, reject) =>
          canvas.toBlob(
            (result) =>
              result
                ? resolve(result)
                : reject(new Error("Không chuyển được ảnh sang PNG")),
            "image/png",
          ),
        );
      }
      // Fallback cho trình duyệt cũ: giữ nguyên ảnh nếu định dạng đã được hỗ trợ.
      return blob;
    }

    function blobToDataUrl(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    }

    // Sao chép nội dung chữ riêng, giữ nguyên hành vi của nút SAO CHÉP BÀI VIẾT.
    $("#bvCopy").addEventListener("click", async () => {
      const articleTitle = title.value.trim();
      const articleText = content.value.trim();
      const plainText = [articleTitle, articleText]
        .filter(Boolean)
        .join("\n\n");
      if (!plainText) {
        setStatus("Chưa có nội dung để sao chép.", true);
        return;
      }
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(plainText);
        } else {
          const temp = document.createElement("textarea");
          temp.value = plainText;
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          root.appendChild(temp);
          temp.select();
          const ok = document.execCommand("copy");
          temp.remove();
          if (!ok) throw new Error("Copy failed");
        }
        setStatus(
          "✓ Đã sao chép tiêu đề và nội dung bài viết. Bạn có thể dán vào Zalo.",
        );
      } catch (err) {
        console.error(err);
        setStatus(
          "Không sao chép được nội dung. Hãy kiểm tra quyền clipboard của trình duyệt.",
          true,
        );
      }
    });

    // Nút mới thay đúng vị trí nút THOÁT FORM: chỉ sao chép ảnh, không mở Zalo.
    $("#bvCopyImage").addEventListener("click", async () => {
      if (!selectedImageBlob) {
        setStatus("Bài viết hiện chưa có ảnh để sao chép.", true);
        return;
      }
      try {
        if (
          !navigator.clipboard ||
          typeof navigator.clipboard.write !== "function" ||
          typeof ClipboardItem === "undefined" ||
          !window.isSecureContext
        ) {
          throw new Error("Clipboard ảnh không được hỗ trợ");
        }
        await loadCompanyWatermarkData();
        const pngBlob = await createWatermarkedImage(selectedImageBlob);
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": pngBlob }),
        ]);
        setStatus(
          "✓ Đã sao chép ảnh có chữ chìm vào bộ nhớ tạm. Mở Zalo và dán ảnh.",
        );
      } catch (err) {
        console.error(err);
        setStatus(
          "Không sao chép được ảnh. Hãy dùng GitHub Pages HTTPS và trình duyệt hỗ trợ Clipboard ảnh.",
          true,
        );
      }
    });

    $("#bvDownloadImage").addEventListener("click", async () => {
      if (!selectedImageBlob) {
        setStatus("Bài viết hiện chưa có ảnh để tải xuống.", true);
        return;
      }
      try {
        await loadCompanyWatermarkData();
        if (
          !companyWatermarkData.tenCongTy &&
          !companyWatermarkData.dienThoai
        ) {
          setStatus(
            "Chưa có tên công ty và số điện thoại trong phần Cài đặt thông tin công ty.",
            true,
          );
          return;
        }
        const pngBlob = await createWatermarkedImage(selectedImageBlob);
        const url = URL.createObjectURL(pngBlob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `anh-bai-viet-${number.value || "01"}-co-chu-chim.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        setStatus("✓ Đã tạo và tải ảnh có chữ chìm.");
      } catch (err) {
        console.error(err);
        setStatus("Không tải được ảnh có chữ chìm. Vui lòng thử lại.", true);
      }
    });

    const close = () => root.classList.remove("bv-show");
    $("#bvCloseX").addEventListener("click", close);
    root.addEventListener("click", (event) => {
      if (event.target === root) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && root.classList.contains("bv-show")) close();
    });

    root._bvFindArticle = findArticle;
  }

  function moFormNoiDungBaiViet() {
    buildForm();
    const root = document.getElementById(ROOT_ID);
    root.classList.add("bv-show");
    loadCompanyWatermarkData();
    const number = root.querySelector("#bvNumber");
    number.value = "01";
    root.querySelector("#bvBadge").textContent = "● BÀI 01";
    root.querySelector("#bvTitle").value = "";
    root.querySelector("#bvContent").value = "";
    root.querySelector("#bvImageInput").value = "";
    root.querySelector("#bvImagePreview").removeAttribute("src");
    root.querySelector("#bvImagePreview").hidden = true;
    root.querySelector("#bvImageEmpty").hidden = false;
    root.querySelector("#bvImageRemove").hidden = true;
    if (root._bvClearImage) root._bvClearImage();
    root.querySelector("#bvStatus").textContent = "";
    root.querySelector("#bvSearchHint").value = "";
    getNextArticleNumber()
      .then((next) => {
        if (!root.classList.contains("bv-show")) return;
        number.value = next;
        root.querySelector("#bvBadge").textContent = `● BÀI ${next}`;
      })
      .catch(console.error);
    root.querySelector("#bvSearchHint").dispatchEvent(new Event("focus"));
    root.querySelector("#bvTitle").focus();
  }

  window.moFormNoiDungBaiViet = moFormNoiDungBaiViet;

  function attachOpenButton() {
    const button = document.getElementById("btnNoiDung");
    if (button && !button.dataset.bvBound) {
      button.dataset.bvBound = "1";
      button.addEventListener("click", moFormNoiDungBaiViet);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachOpenButton);
  } else {
    attachOpenButton();
  }
})();
