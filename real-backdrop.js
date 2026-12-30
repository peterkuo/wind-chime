'use strict';

// Shared standalone Real-World Backdrop & Framing Lock controller (v2 — Jury 2.1 hardened, zero external dependencies).
// Bundled inline automatically into offline.html by tools/offline.mjs and isolated by tools/history.mjs.
(() => {
  const MAX_PHOTO_SIDE = 2048;
  const BLUR_SIDE = 256;
  const MAX_DOM_CANVAS_PIXELS = 8000000;

  const I18N = {
    en: {
      secTitle: 'Background environment',
      modeStudio: 'Studio default',
      modeReal: 'My real scene',
      pickPhoto: 'Choose photo',
      takePhoto: 'Take photo',
      adjustFrame: 'Adjust framing',
      removePhoto: 'Remove photo',
      blurLabel: 'Background blur',
      sizeLabel: 'Object scale',
      targetObj: 'Move object',
      targetBg: 'Move photo',
      resetFrame: 'Reset',
      doneLock: 'Done & lock',
      hudHint: 'Drag to align with your desk or window · Pinch, wheel, or arrow keys',
      dropHint: 'Drop image to use as real-world background',
      toastApplied: 'Real-world background applied',
      toastSessionOnly: 'Background applied for this session (offline storage restricted)',
      toastLocked: 'Framing locked — gestures now control the object',
      toastRemoved: 'Restored studio background',
      toastBadFile: 'Please select a valid image file'
    },
    'zh-TW': {
      secTitle: '背景環境',
      modeStudio: '原廠攝影棚',
      modeReal: '我的實景背景',
      pickPhoto: '選擇照片',
      takePhoto: '拍攝照片',
      adjustFrame: '調整構圖',
      removePhoto: '移除照片',
      blurLabel: '背景景深柔焦',
      sizeLabel: '擺件大小',
      targetObj: '移動擺件',
      targetBg: '移動照片',
      resetFrame: '重設對齊',
      doneLock: '完成並鎖定',
      hudHint: '拖曳或方向鍵對齊桌面與窗邊位置 · 雙指或滾輪縮放大小',
      dropHint: '放開圖片以套用為實景背景',
      toastApplied: '已套用我的實景背景',
      toastSessionOnly: '已套用實景背景（目前環境僅當次有效）',
      toastLocked: '構圖已鎖定，手勢已恢復操作器物',
      toastRemoved: '已恢復原廠攝影棚背景',
      toastBadFile: '請選擇有效的圖片檔案'
    },
    'zh-CN': {
      secTitle: '背景环境',
      modeStudio: '原厂摄影棚',
      modeReal: '我的实景背景',
      pickPhoto: '选择照片',
      takePhoto: '拍摄照片',
      adjustFrame: '调整构图',
      removePhoto: '移除照片',
      blurLabel: '背景景深柔焦',
      sizeLabel: '摆件大小',
      targetObj: '移动摆件',
      targetBg: '移动照片',
      resetFrame: '重置对齐',
      doneLock: '完成并锁定',
      hudHint: '拖拽或方向键对齐桌面与窗边位置 · 双指或滚轮缩放大小',
      dropHint: '松开图片以设为实景背景',
      toastApplied: '已应用我的实景背景',
      toastSessionOnly: '已应用实景背景（当前环境仅本次有效）',
      toastLocked: '构图已锁定，手势已恢复操作器物',
      toastRemoved: '已恢复原厂摄影棚背景',
      toastBadFile: '请选择有效的图片文件'
    },
    ja: {
      secTitle: '背景環境',
      modeStudio: 'スタジオ背景',
      modeReal: '実景フォト背景',
      pickPhoto: '写真を選択',
      takePhoto: '写真を撮る',
      adjustFrame: '構図を調整',
      removePhoto: '写真を削除',
      blurLabel: '背景ボケ量',
      sizeLabel: 'サイズ',
      targetObj: '本体を移動',
      targetBg: '写真を移動',
      resetFrame: 'リセット',
      doneLock: '完了して固定',
      hudHint: 'ドラッグや矢印キーで位置合わせ · ピンチ／ホイールで拡大縮小',
      dropHint: '画像をドロップして実景背景に設定',
      toastApplied: '実景背景を適用しました',
      toastSessionOnly: '実景背景を適用しました（このセッションのみ保存）',
      toastLocked: '構図を固定しました',
      toastRemoved: 'スタジオ背景に戻しました',
      toastBadFile: '有効な画像ファイルを選択してください'
    },
    ko: {
      secTitle: '배경 환경',
      modeStudio: '스튜디오 기본',
      modeReal: '내 공간 사진',
      pickPhoto: '사진 선택',
      takePhoto: '사진 촬영',
      adjustFrame: '구도 조정',
      removePhoto: '사진 제거',
      blurLabel: '배경 흐림(보케)',
      sizeLabel: '오브제 크기',
      targetObj: '오브제 이동',
      targetBg: '사진 이동',
      resetFrame: '초기화',
      doneLock: '완료 및 잠금',
      hudHint: '드래그·방향키로 위치 맞춤 · 두 손가락이나 휠로 크기 조절',
      dropHint: '이미지를 놓아 실제 배경으로 적용',
      toastApplied: '내 공간 배경이 적용되었습니다',
      toastSessionOnly: '배경이 적용되었습니다 (현재 세션에서만 유지)',
      toastLocked: '구도가 잠겼습니다',
      toastRemoved: '스튜디오 배경으로 복원했습니다',
      toastBadFile: '올바른 이미지 파일을 선택해 주세요'
    },
    es: {
      secTitle: 'Entorno de fondo',
      modeStudio: 'Estudio',
      modeReal: 'Mi foto real',
      pickPhoto: 'Elegir foto',
      takePhoto: 'Tomar foto',
      adjustFrame: 'Ajustar encuadre',
      removePhoto: 'Quitar foto',
      blurLabel: 'Desenfoque',
      sizeLabel: 'Tamaño',
      targetObj: 'Mover objeto',
      targetBg: 'Mover foto',
      resetFrame: 'Restablecer',
      doneLock: 'Listo y bloquear',
      hudHint: 'Arrastra o usa flechas para alinear · Pellizca o usa la rueda para escalar',
      dropHint: 'Suelta la imagen para usarla de fondo',
      toastApplied: 'Fondo real aplicado',
      toastSessionOnly: 'Fondo aplicado en esta sesión',
      toastLocked: 'Encuadre bloqueado',
      toastRemoved: 'Fondo de estudio restaurado',
      toastBadFile: 'Selecciona un archivo de imagen válido'
    },
    pt: {
      secTitle: 'Ambiente de fundo',
      modeStudio: 'Estúdio',
      modeReal: 'Minha foto real',
      pickPhoto: 'Escolher foto',
      takePhoto: 'Tirar foto',
      adjustFrame: 'Ajustar enquadramento',
      removePhoto: 'Remover foto',
      blurLabel: 'Desfoque',
      sizeLabel: 'Tamanho',
      targetObj: 'Mover objeto',
      targetBg: 'Mover foto',
      resetFrame: 'Redefinir',
      doneLock: 'Concluir e travar',
      hudHint: 'Arraste ou use as setas para alinhar · Pinça ou roda para ajustar escala',
      dropHint: 'Solte a imagem para definir como fundo',
      toastApplied: 'Fundo real aplicado',
      toastSessionOnly: 'Fundo aplicado nesta sessão',
      toastLocked: 'Enquadramento travado',
      toastRemoved: 'Fundo de estúdio restaurado',
      toastBadFile: 'Selecione um arquivo de imagem válido'
    },
    fr: {
      secTitle: 'Arrière-plan',
      modeStudio: 'Studio',
      modeReal: 'Ma photo réelle',
      pickPhoto: 'Choisir une photo',
      takePhoto: 'Prendre une photo',
      adjustFrame: 'Ajuster le cadrage',
      removePhoto: 'Supprimer la photo',
      blurLabel: 'Flou de profondeur',
      sizeLabel: 'Taille',
      targetObj: 'Déplacer l’objet',
      targetBg: 'Déplacer la photo',
      resetFrame: 'Réinitialiser',
      doneLock: 'Valider et verrouiller',
      hudHint: 'Glissez ou flèches pour aligner · Pincez ou molette pour zoomer',
      dropHint: 'Déposez une image comme arrière-plan réel',
      toastApplied: 'Arrière-plan réel appliqué',
      toastSessionOnly: 'Arrière-plan appliqué pour cette session',
      toastLocked: 'Cadrage verrouillé',
      toastRemoved: 'Arrière-plan studio rétabli',
      toastBadFile: 'Veuillez choisir une image valide'
    },
    de: {
      secTitle: 'Hintergrundumgebung',
      modeStudio: 'Studio',
      modeReal: 'Eigenes Foto',
      pickPhoto: 'Foto wählen',
      takePhoto: 'Foto aufnehmen',
      adjustFrame: 'Position anpassen',
      removePhoto: 'Foto entfernen',
      blurLabel: 'Tiefenunschärfe',
      sizeLabel: 'Objektgröße',
      targetObj: 'Objekt bewegen',
      targetBg: 'Foto bewegen',
      resetFrame: 'Zurücksetzen',
      doneLock: 'Fertig & sperren',
      hudHint: 'Ziehen oder Pfeiltasten zum Ausrichten · Zwei Finger oder Mausrad zum Skalieren',
      dropHint: 'Bild ablegen, um es als Hintergrund zu nutzen',
      toastApplied: 'Realer Hintergrund angewendet',
      toastSessionOnly: 'Hintergrund für diese Sitzung aktiv',
      toastLocked: 'Ausrichtung gesperrt',
      toastRemoved: 'Studio-Hintergrund wiederhergestellt',
      toastBadFile: 'Bitte eine gültige Bilddatei wählen'
    },
    it: {
      secTitle: 'Ambiente di sfondo',
      modeStudio: 'Studio',
      modeReal: 'Mia foto reale',
      pickPhoto: 'Scegli foto',
      takePhoto: 'Scatta foto',
      adjustFrame: 'Regola inquadratura',
      removePhoto: 'Rimuovi foto',
      blurLabel: 'Sfocatura',
      sizeLabel: 'Dimensione',
      targetObj: 'Sposta oggetto',
      targetBg: 'Sposta foto',
      resetFrame: 'Reimposta',
      doneLock: 'Fatto e blocca',
      hudHint: 'Trascina o frecce per allineare · Pizzica o rotellina per scalare',
      dropHint: 'Rilascia l’immagine per usarla come sfondo',
      toastApplied: 'Sfondo reale applicato',
      toastSessionOnly: 'Sfondo applicato per questa sessione',
      toastLocked: 'Inquadratura bloccata',
      toastRemoved: 'Sfondo studio ripristinato',
      toastBadFile: 'Seleziona un file immagine valido'
    },
    ru: {
      secTitle: 'Фоновая среда',
      modeStudio: 'Студия',
      modeReal: 'Моё фото',
      pickPhoto: 'Выбрать фото',
      takePhoto: 'Сделать фото',
      adjustFrame: 'Настроить кадр',
      removePhoto: 'Удалить фото',
      blurLabel: 'Размытие фона',
      sizeLabel: 'Размер',
      targetObj: 'Двигать объект',
      targetBg: 'Двигать фото',
      resetFrame: 'Сброс',
      doneLock: 'Готово и закрепить',
      hudHint: 'Перетащите или стрелками выровняйте · Щипок или колесо для масштаба',
      dropHint: 'Перетащите изображение сюда для установки фона',
      toastApplied: 'Реальный фон применён',
      toastSessionOnly: 'Фон применён на текущий сеанс',
      toastLocked: 'Кадр закреплён',
      toastRemoved: 'Студийный фон восстановлен',
      toastBadFile: 'Выберите корректный файл изображения'
    },
    tr: {
      secTitle: 'Arka plan ortamı',
      modeStudio: 'Stüdyo',
      modeReal: 'Gerçek fotoğrafım',
      pickPhoto: 'Fotoğraf seç',
      takePhoto: 'Fotoğraf çek',
      adjustFrame: 'Konumu ayarla',
      removePhoto: 'Fotoğrafı kaldır',
      blurLabel: 'Alan derinliği',
      sizeLabel: 'Boyut',
      targetObj: 'Nesneyi taşı',
      targetBg: 'Fotoğrafı taşı',
      resetFrame: 'Sıfırla',
      doneLock: 'Tamam ve kilitle',
      hudHint: 'Masaya hizalamak için sürükleyin veya ok tuşlarını kullanın',
      dropHint: 'Arka plan yapmak için görseli bırakın',
      toastApplied: 'Gerçek arka plan uygulandı',
      toastSessionOnly: 'Arka plan bu oturum için uygulandı',
      toastLocked: 'Konum kilitlendi',
      toastRemoved: 'Stüdyo arka planına dönüldü',
      toastBadFile: 'Lütfen geçerli bir görsel seçin'
    },
    ar: {
      secTitle: 'بيئة الخلفية',
      modeStudio: 'خلفية الاستوديو',
      modeReal: 'صورتي الواقعية',
      pickPhoto: 'اختيار صورة',
      takePhoto: 'التقاط صورة',
      adjustFrame: 'ضبط الموضع',
      removePhoto: 'إزالة الصورة',
      blurLabel: 'تمويه العمق',
      sizeLabel: 'حجم المجسم',
      targetObj: 'تحريك المجسم',
      targetBg: 'تحريك الصورة',
      resetFrame: 'إعادة الضبط',
      doneLock: 'تم وتثبيت',
      hudHint: 'اسحب أو استخدم الأسهم للمحاذاة · قرّب بإصبعين أو بعجلة الفأرة لتغيير الحجم',
      dropHint: 'أفلت الصورة لتعيينها خلفية واقعية',
      toastApplied: 'تم تطبيق الخلفية الواقعية',
      toastSessionOnly: 'تم تطبيق الخلفية لهذه الجلسة فقط',
      toastLocked: 'تم تثبيت الموضع',
      toastRemoved: 'تمت استعادة خلفية الاستوديو',
      toastBadFile: 'يرجى اختيار ملف صورة صالح'
    },
    hi: {
      secTitle: 'पृष्ठभूमि वातावरण',
      modeStudio: 'स्टूडियो',
      modeReal: 'मेरी असली फ़ोटो',
      pickPhoto: 'फ़ोटो चुनें',
      takePhoto: 'फ़ोटो लें',
      adjustFrame: 'स्थिति सेट करें',
      removePhoto: 'फ़ोटो हटाएँ',
      blurLabel: 'पृष्ठभूमि धुंधलापन',
      sizeLabel: 'आकार',
      targetObj: 'वस्तु खिसकाएँ',
      targetBg: 'फ़ोटो खिसकाएँ',
      resetFrame: 'रीसेट',
      doneLock: 'पूर्ण व लॉक',
      hudHint: 'मेज़ से मिलाने के लिए खींचें या तीर कुंजी दबाएँ · ज़ूम के लिए पिंच या स्क्रॉल करें',
      dropHint: 'पृष्ठभूमि बनाने के लिए चित्र यहाँ छोड़ें',
      toastApplied: 'वास्तविक पृष्ठभूमि लागू हो गई',
      toastSessionOnly: 'पृष्ठभूमि इस सत्र के लिए लागू है',
      toastLocked: 'स्थिति लॉक हो गई',
      toastRemoved: 'स्टूडियो पृष्ठभूमि बहाल हुई',
      toastBadFile: 'कृपया सही चित्र फ़ाइल चुनें'
    },
    bn: {
      secTitle: 'পটভূমি পরিবেশ',
      modeStudio: 'স্টুডিও',
      modeReal: 'আমার বাস্তব ছবি',
      pickPhoto: 'ছবি বাছুন',
      takePhoto: 'ছবি তুলুন',
      adjustFrame: 'অবস্থান সমন্বয়',
      removePhoto: 'ছবি সরান',
      blurLabel: 'পটভূমি ব্লার',
      sizeLabel: 'আকার',
      targetObj: 'বস্তু সরান',
      targetBg: 'ছবি সরান',
      resetFrame: 'রিসেট',
      doneLock: 'সম্পন্ন ও লক',
      hudHint: 'টেবিলের সাথে মেলাতে টেনে আনুন বা তীর বোতাম চাপুন · জুম করতে পিঞ্চ বা স্ক্রল করুন',
      dropHint: 'বাস্তব পটভূমি করতে ছবিটি ছাড়ুন',
      toastApplied: 'বাস্তব পটভূমি প্রয়োগ হয়েছে',
      toastSessionOnly: 'এই সেশনের জন্য পটভূমি প্রয়োগ হয়েছে',
      toastLocked: 'অবস্থান লক করা হয়েছে',
      toastRemoved: 'স্টুডিও পটভূমি ফিরে এসেছে',
      toastBadFile: 'অনুগ্রহ করে সঠিক ছবির ফাইল বাছুন'
    },
    id: {
      secTitle: 'Lingkungan latar',
      modeStudio: 'Studio bawaan',
      modeReal: 'Foto ruang saya',
      pickPhoto: 'Pilih foto',
      takePhoto: 'Ambil foto',
      adjustFrame: 'Atur posisi',
      removePhoto: 'Hapus foto',
      blurLabel: 'Blur latar',
      sizeLabel: 'Ukuran objek',
      targetObj: 'Geser objek',
      targetBg: 'Geser foto',
      resetFrame: 'Atur ulang',
      doneLock: 'Selesai & kunci',
      hudHint: 'Geser atau tombol panah agar sejajar meja · Cubit atau gulir untuk ukuran',
      dropHint: 'Lepaskan gambar untuk dijadikan latar nyata',
      toastApplied: 'Latar nyata diterapkan',
      toastSessionOnly: 'Latar diterapkan untuk sesi ini',
      toastLocked: 'Posisi dikunci',
      toastRemoved: 'Latar studio dipulihkan',
      toastBadFile: 'Pilih file gambar yang valid'
    },
    vi: {
      secTitle: 'Môi trường nền',
      modeStudio: 'Phòng chụp',
      modeReal: 'Ảnh không gian thật',
      pickPhoto: 'Chọn ảnh',
      takePhoto: 'Chụp ảnh',
      adjustFrame: 'Căn chỉnh bố cục',
      removePhoto: 'Xóa ảnh',
      blurLabel: 'Độ mờ hậu cảnh',
      sizeLabel: 'Kích thước',
      targetObj: 'Di chuyển vật thể',
      targetBg: 'Di chuyển ảnh',
      resetFrame: 'Đặt lại',
      doneLock: 'Xong & khóa',
      hudHint: 'Kéo hoặc phím mũi tên để khớp mặt bàn · Chụm hai ngón hoặc cuộn chuột để thu phóng',
      dropHint: 'Thả ảnh để đặt làm nền thực tế',
      toastApplied: 'Đã áp dụng nền thực tế',
      toastSessionOnly: 'Đã áp dụng nền cho phiên hiện tại',
      toastLocked: 'Đã khóa bố cục',
      toastRemoved: 'Đã khôi phục nền phòng chụp',
      toastBadFile: 'Vui lòng chọn tệp hình ảnh hợp lệ'
    },
    th: {
      secTitle: 'สภาพแวดล้อมพื้นหลัง',
      modeStudio: 'สตูดิโอต้นฉบับ',
      modeReal: 'ภาพถ่ายสถานที่จริง',
      pickPhoto: 'เลือกรูปภาพ',
      takePhoto: 'ถ่ายภาพ',
      adjustFrame: 'ปรับตำแหน่งวาง',
      removePhoto: 'ลบรูปภาพ',
      blurLabel: 'ละลายฉากหลัง',
      sizeLabel: 'ขนาดชิ้นงาน',
      targetObj: 'เลื่อนชิ้นงาน',
      targetBg: 'เลื่อนรูปภาพ',
      resetFrame: 'รีเซ็ต',
      doneLock: 'เสร็จสิ้นและล็อก',
      hudHint: 'ลากหรือใช้ปุ่มลูกศรเพื่อจัดวางบนโต๊ะ · ถ่างนิ้วหรือหมุนล้อเมาส์เพื่อปรับขนาด',
      dropHint: 'วางรูปภาพเพื่อใช้เป็นพื้นหลังจริง',
      toastApplied: 'ใช้พื้นหลังสถานที่จริงแล้ว',
      toastSessionOnly: 'ใช้พื้นหลังสำหรับเซสชันนี้แล้ว',
      toastLocked: 'ล็อกตำแหน่งเรียบร้อย',
      toastRemoved: 'คืนค่าพื้นหลังสตูดิโอแล้ว',
      toastBadFile: 'กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง'
    }
  };

  function resolveLang(raw) {
    const tag = String(raw || document.documentElement.lang || 'en').trim();
    if (I18N[tag]) return tag;
    const lower = tag.toLowerCase().replaceAll('_', '-');
    if (lower.startsWith('zh')) {
      return (lower.includes('hant') || lower.includes('tw') || lower.includes('hk') || lower.includes('mo'))
        ? 'zh-TW' : 'zh-CN';
    }
    const base = lower.split('-')[0];
    return I18N[base] ? base : 'en';
  }

  function defaultPose() {
    return { bgX: 0, bgY: 0, bgScale: 1, objX: 0, objY: 0, objScale: 1 };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function cleanPose(p) {
    if (!p || typeof p !== 'object') return defaultPose();
    return {
      bgX: clamp(Number(p.bgX) || 0, -1, 1),
      bgY: clamp(Number(p.bgY) || 0, -1, 1),
      bgScale: clamp(Number(p.bgScale) || 1, 1.0, 3.2),
      objX: clamp(Number(p.objX) || 0, -0.45, 0.45),
      objY: clamp(Number(p.objY) || 0, -0.45, 0.45),
      objScale: clamp(Number(p.objScale) || 1, 0.52, 1.48)
    };
  }

  function releaseCanvas(c) {
    if (!c) return;
    try { c.width = 0; c.height = 0; } catch {}
  }

  const STYLE_CSS = `
.rb-section {
  margin: 10px 0 12px;
  padding: 12px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--ink, #1d1c1a) 5%, transparent);
  border: 1px solid color-mix(in srgb, var(--ink, #1d1c1a) 12%, transparent);
}
.rb-title {
  margin: 0 0 8px;
  font-size: 0.84rem;
  font-weight: 650;
  color: var(--ink-muted, var(--muted, #55524d));
  letter-spacing: 0.01em;
}
.rb-seg {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 8px;
}
.rb-btn, .rb-seg-btn {
  min-height: 44px;
  padding: 8px 11px;
  border-radius: 11px;
  border: 1px solid color-mix(in srgb, var(--ink, #1d1c1a) 15%, transparent);
  background: var(--surface, var(--panel, var(--bg, rgba(255,255,255,0.84))));
  color: var(--ink, #1d1c1a);
  font: inherit;
  font-size: 0.88rem;
  font-weight: 560;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.rb-seg-btn[aria-checked="true"] {
  background: var(--ink, #1d1c1a);
  color: var(--surface, var(--panel, var(--bg, #faf8f5)));
  border-color: var(--ink, #1d1c1a);
}
.rb-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.rb-actions.rb-single-pick > .rb-pick-span {
  grid-column: 1 / -1;
}
.rb-btn-danger {
  color: color-mix(in srgb, #e03a3c 76%, var(--ink, #1d1c1a));
}
.rb-btn:focus-visible, .rb-seg-btn:focus-visible {
  outline: 3px solid var(--focus, currentColor);
  outline-offset: 2px;
}
.rb-hud-btn:focus-visible, .rb-slider:focus-visible {
  outline: 3px solid #f7d97e;
  outline-offset: 2px;
}
.rb-capture {
  position: fixed;
  inset: 0;
  z-index: 60;
  touch-action: none;
  cursor: grab;
  background: transparent;
}
.rb-capture:active {
  cursor: grabbing;
}
.rb-hud {
  position: fixed;
  left: 50%;
  bottom: max(14px, calc(env(safe-area-inset-bottom, 0px) + 10px));
  transform: translateX(-50%);
  z-index: 65;
  width: min(460px, calc(100vw - 24px));
  padding: 12px 14px;
  border-radius: 18px;
  background: rgba(24, 24, 26, 0.86);
  color: #f7f5f0;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.34);
  border: 1px solid rgba(255, 255, 255, 0.15);
  font-family: system-ui, -apple-system, sans-serif;
  transition: opacity 0.14s ease;
}
.rb-hud.is-dragging {
  opacity: 0.14;
  pointer-events: none;
}
.rb-hud[hidden], .rb-capture[hidden], .rb-drop[hidden], .rb-dom-bg[hidden], .rb-btn[hidden] {
  display: none !important;
}
.rb-hud-hint {
  margin: 0 0 8px;
  font-size: 0.78rem;
  line-height: 1.35;
  color: rgba(247, 245, 240, 0.84);
  text-align: center;
}
.rb-hud-targets {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 6px;
}
.rb-hud-btn {
  min-height: 44px;
  padding: 7px 12px;
  border-radius: 11px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.1);
  color: #f7f5f0;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}
.rb-hud-btn[aria-pressed="true"] {
  background: #f7f5f0;
  color: #18181a;
  border-color: #f7f5f0;
}
.rb-hud-btn.rb-primary {
  background: #e8c468;
  color: #1b170e;
  border-color: #e8c468;
}
.rb-hud-sliders {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 8px;
}
.rb-slider-wrap {
  display: flex;
  flex-direction: column;
  gap: 0;
  font-size: 0.76rem;
  color: rgba(247, 245, 240, 0.88);
}
.rb-slider {
  width: 100%;
  min-height: 44px;
  margin: 0;
  background: transparent;
  accent-color: #e8c468;
  cursor: pointer;
}
.rb-hud-foot {
  display: grid;
  grid-template-columns: 1fr 1.45fr;
  gap: 8px;
}
.rb-drop {
  position: fixed;
  inset: 12px;
  z-index: 70;
  border-radius: 20px;
  border: 2.5px dashed rgba(255, 255, 255, 0.88);
  background: rgba(20, 22, 26, 0.42);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.02rem;
  font-weight: 650;
  pointer-events: none;
  backdrop-filter: blur(4px);
}
.rb-dom-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background: #141414;
}
.rb-dom-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
html.rb-dom-active, html.rb-dom-active body {
  background: transparent !important;
}
html[data-rb-tone="dark"] #chrome #appTitle,
html[data-rb-tone="dark"] #chrome .meta-line,
html[data-rb-tone="dark"] .topbar #appTitle,
html[data-rb-tone="dark"] .topbar .release-stamp {
  color: #f6f4ef !important;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.88), 0 0 14px rgba(0, 0, 0, 0.68) !important;
}
html[data-rb-tone="light"] #chrome #appTitle,
html[data-rb-tone="light"] #chrome .meta-line,
html[data-rb-tone="light"] .topbar #appTitle,
html[data-rb-tone="light"] .topbar .release-stamp {
  color: #18191b !important;
  text-shadow: 0 1px 4px rgba(255, 255, 255, 0.96), 0 0 14px rgba(255, 255, 255, 0.85) !important;
}
@media (max-width: 420px) {
  .rb-hud-sliders {
    grid-template-columns: 1fr;
    gap: 2px;
  }
}
@media (max-height: 500px) {
  .rb-hud {
    padding: 8px 12px;
    bottom: max(6px, env(safe-area-inset-bottom, 0px));
  }
  .rb-hud-hint {
    margin-bottom: 4px;
    font-size: 0.72rem;
  }
  .rb-hud-sliders {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 4px;
  }
}
`;

  function injectStyles() {
    if (document.getElementById('realBackdropStyle')) return;
    const style = document.createElement('style');
    style.id = 'realBackdropStyle';
    style.textContent = STYLE_CSS;
    document.head.appendChild(style);
  }

  // Storage helpers strictly use direct localStorage.getItem/setItem/removeItem and indexedDB.open
  // calls inside try/catch so tools/history.mjs archive isolation rewrites every call cleanly.
  function readConfig(cfgKey) {
    try {
      const raw = localStorage.getItem(cfgKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        v: 1,
        enabled: Boolean(parsed.enabled),
        blur: clamp(Number.isFinite(Number(parsed.blur)) ? Number(parsed.blur) : 0.22, 0, 1),
        portrait: cleanPose(parsed.portrait),
        landscape: cleanPose(parsed.landscape)
      };
    } catch {
      return null;
    }
  }

  function writeConfig(cfgKey, state) {
    try {
      localStorage.setItem(cfgKey, JSON.stringify({
        v: 1,
        enabled: Boolean(state.enabled),
        blur: clamp(state.blur, 0, 1),
        portrait: cleanPose(state.portrait),
        landscape: cleanPose(state.landscape)
      }));
    } catch {}
  }

  function openPhotoDB(dbName) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(val);
      };
      const timer = setTimeout(() => done(reject, Error('idb timeout')), 1800);
      let req;
      try {
        req = indexedDB.open(dbName, 1);
      } catch (err) {
        done(reject, err);
        return;
      }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('photo')) {
          db.createObjectStore('photo');
        }
      };
      req.onblocked = () => done(reject, Error('idb blocked'));
      req.onsuccess = () => done(resolve, req.result);
      req.onerror = () => done(reject, req.error || Error('idb error'));
    });
  }

  async function loadPhotoBlob(dbName) {
    const db = await openPhotoDB(dbName);
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction('photo', 'readonly');
        const req = tx.objectStore('photo').get('current');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => { try { db.close(); } catch {} };
        tx.onerror = () => { try { db.close(); } catch {} };
      } catch (err) {
        try { db.close(); } catch {}
        reject(err);
      }
    });
  }

  async function savePhotoBlob(dbName, blob) {
    const db = await openPhotoDB(dbName);
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction('photo', 'readwrite');
        tx.objectStore('photo').put(blob, 'current');
        tx.oncomplete = () => { try { db.close(); } catch {} resolve(true); };
        tx.onerror = () => { const e = tx.error; try { db.close(); } catch {} reject(e || Error('put failed')); };
      } catch (err) {
        try { db.close(); } catch {}
        reject(err);
      }
    });
  }

  async function deletePhotoBlob(dbName) {
    const db = await openPhotoDB(dbName);
    return new Promise(resolve => {
      try {
        const tx = db.transaction('photo', 'readwrite');
        tx.objectStore('photo').delete('current');
        tx.oncomplete = () => { try { db.close(); } catch {} resolve(true); };
        tx.onerror = () => { try { db.close(); } catch {} resolve(false); };
      } catch {
        try { db.close(); } catch {}
        resolve(false);
      }
    });
  }

  async function decodeImageSource(blob) {
    if (typeof createImageBitmap === 'function') {
      try {
        const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
        return { source: bmp, width: bmp.width, height: bmp.height, close: () => { try { bmp.close(); } catch {} } };
      } catch {
        try {
          const bmp = await createImageBitmap(blob);
          return { source: bmp, width: bmp.width, height: bmp.height, close: () => { try { bmp.close(); } catch {} } };
        } catch {}
      }
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) { reject(Error('empty image')); return; }
        resolve({ source: img, width: w, height: h, close: () => {} });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(Error('decode failed'));
      };
      img.src = url;
    });
  }

  function buildBlurAndStats(sharpCanvas) {
    const ratio = sharpCanvas.width / Math.max(1, sharpCanvas.height);
    const bw = ratio >= 1 ? BLUR_SIDE : Math.max(64, Math.round(BLUR_SIDE * ratio));
    const bh = ratio >= 1 ? Math.max(64, Math.round(BLUR_SIDE / ratio)) : BLUR_SIDE;

    const c1 = document.createElement('canvas');
    c1.width = bw;
    c1.height = bh;
    const g1 = c1.getContext('2d');

    const c2 = document.createElement('canvas');
    c2.width = Math.max(32, Math.round(bw * 0.45));
    c2.height = Math.max(32, Math.round(bh * 0.45));
    const g2 = c2.getContext('2d');

    g1.drawImage(sharpCanvas, 0, 0, bw, bh);
    for (let pass = 0; pass < 3; pass++) {
      if ('filter' in g2) g2.filter = 'blur(4px)';
      g2.clearRect(0, 0, c2.width, c2.height);
      g2.drawImage(c1, 0, 0, c2.width, c2.height);
      if ('filter' in g1) g1.filter = 'blur(6px)';
      g1.clearRect(0, 0, bw, bh);
      g1.drawImage(c2, 0, 0, bw, bh);
    }
    if ('filter' in g1) g1.filter = 'none';
    releaseCanvas(c2);

    const sw = 16, sh = 16;
    const sc = document.createElement('canvas');
    sc.width = sw;
    sc.height = sh;
    const sg = sc.getContext('2d');
    sg.drawImage(c1, 0, 0, sw, sh);
    const data = sg.getImageData(0, 0, sw, sh).data;
    releaseCanvas(sc);

    let rAll = 0, gAll = 0, bAll = 0;
    let rTop = 0, gTop = 0, bTop = 0, nTop = 0;
    let rBot = 0, gBot = 0, bBot = 0, nBot = 0;
    const total = sw * sh;
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const idx = (y * sw + x) * 4;
        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        rAll += r; gAll += g; bAll += b;
        if (y < sh >> 1) {
          rTop += r; gTop += g; bTop += b; nTop++;
        } else {
          rBot += r; gBot += g; bBot += b; nBot++;
        }
      }
    }
    const avg = [rAll / total, gAll / total, bAll / total];
    const top = [rTop / Math.max(1, nTop), gTop / Math.max(1, nTop), bTop / Math.max(1, nTop)];
    const bot = [rBot / Math.max(1, nBot), gBot / Math.max(1, nBot), bBot / Math.max(1, nBot)];
    const luma = 0.2126 * avg[0] + 0.7152 * avg[1] + 0.0722 * avg[2];
    const topLuma = 0.2126 * top[0] + 0.7152 * top[1] + 0.0722 * top[2];

    return { blurCanvas: c1, stats: { avg, top, bot, luma, topLuma } };
  }

  function canvasToJpegBlob(canvas) {
    return new Promise(resolve => {
      if (!canvas || !canvas.width || typeof canvas.toBlob !== 'function') {
        resolve(null);
        return;
      }
      canvas.toBlob(b => resolve(b), 'image/jpeg', 0.86);
    });
  }

  // Pure math helper (exported on createRealBackdrop.mathTest for unit round-trip verification)
  function mapClientToObject(clientX, clientY, r, pose, mode, pivotY, vw, vh) {
    const s = pose.objScale;
    if (mode === 'dom') {
      // r is the ALREADY CSS-transformed bounding client rect of stageEl:
      // CSS transformOrigin: (0.5 * W0, pivotY * H0), transform: translate3d(tx, ty, 0) scale(s)
      const tx = pose.objX * vw;
      const ty = pose.objY * vh;
      const w0 = r.width / Math.max(1e-4, s);
      const h0 = r.height / Math.max(1e-4, s);
      const l0 = r.left - tx - 0.5 * w0 * (1 - s);
      const t0 = r.top - ty - pivotY * h0 * (1 - s);
      const u = (clientX - r.left) / Math.max(1e-4, r.width);
      const v = (clientY - r.top) / Math.max(1e-4, r.height);
      return [l0 + u * w0, t0 + v * h0];
    }
    const cx = r.left + r.width * (0.5 + pose.objX);
    const cy = r.top + r.height * (pivotY + pose.objY);
    const ox = r.left + r.width * 0.5 + (clientX - cx) / s;
    const oy = r.top + r.height * pivotY + (clientY - cy) / s;
    return [ox, oy];
  }

  function mapObjectToScreen(sx, sy, viewW, viewH, pose, pivotY) {
    const dx = viewW * (0.5 + pose.objX) + (sx - viewW * 0.5) * pose.objScale;
    const dy = viewH * (pivotY + pose.objY) + (sy - viewH * pivotY) * pose.objScale;
    return [dx, dy, pose.objScale];
  }

  function createRealBackdrop(options = {}) {
    const slug = String(options.slug || 'webapp').trim();
    const mode = options.mode === 'dom' ? 'dom' : 'webgl';
    const anchor = options.anchor === 'top' ? 'top' : 'desk';
    const dialog = options.dialog || document.getElementById('helpDialog');
    const stageEl = options.stageEl || document.getElementById('stage');
    const onChange = typeof options.onChange === 'function' ? options.onChange : () => {};
    const showToast = typeof options.showToast === 'function' ? options.showToast : () => {};
    const onEnterFraming = typeof options.onEnterFraming === 'function' ? options.onEnterFraming : () => {};
    const onExitFraming = typeof options.onExitFraming === 'function' ? options.onExitFraming : () => {};

    const cfgKey = slug + '.backdropCfg';
    const dbName = slug + '.backdropDB';
    const hasMobileCamera = Boolean(('ontouchstart' in window) || (navigator.maxTouchPoints > 0));

    injectStyles();

    const saved = readConfig(cfgKey);
    let opSeq = 0;
    let preFramingFocus = null;

    const state = {
      enabled: saved ? saved.enabled : false,
      hasPhoto: false,
      blur: saved ? saved.blur : 0.22,
      portrait: saved ? saved.portrait : defaultPose(),
      landscape: saved ? saved.landscape : defaultPose(),
      framing: false,
      dragTarget: 'obj', // 'obj' | 'bg'
      imgW: 1,
      imgH: 1,
      sharpCanvas: null,
      blurCanvas: null,
      stats: { avg: [0.55, 0.53, 0.50], top: [0.64, 0.65, 0.67], bot: [0.46, 0.42, 0.37], luma: 0.53, topLuma: 0.65 },
      texVersion: 0
    };

    function getPivotY() {
      return mode === 'dom' ? (anchor === 'top' ? 0.08 : 0.68) : 0.5;
    }

    function isPortraitViewport() {
      return (window.innerHeight || 800) > (window.innerWidth || 1280);
    }

    function currentPose() {
      return isPortraitViewport() ? state.portrait : state.landscape;
    }

    function isActive() {
      return Boolean(state.enabled && state.hasPhoto && state.sharpCanvas);
    }

    function t(key) {
      const code = resolveLang();
      return (I18N[code] && I18N[code][key]) || I18N.en[key] || key;
    }

    // --- Hidden file inputs ---
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;

    const cameraInput = document.createElement('input');
    cameraInput.type = 'file';
    cameraInput.accept = 'image/*';
    cameraInput.setAttribute('capture', 'environment');
    cameraInput.hidden = true;

    document.body.append(fileInput, cameraInput);

    // --- Inject section inside #helpDialog ---
    const section = document.createElement('section');
    section.id = 'realBackdropSection';
    section.className = 'rb-section';

    const titleEl = document.createElement('h3');
    titleEl.className = 'rb-title';

    const segWrap = document.createElement('div');
    segWrap.className = 'rb-seg';
    segWrap.setAttribute('role', 'radiogroup');

    const btnStudio = document.createElement('button');
    btnStudio.type = 'button';
    btnStudio.className = 'rb-seg-btn';
    btnStudio.setAttribute('role', 'radio');

    const btnReal = document.createElement('button');
    btnReal.type = 'button';
    btnReal.className = 'rb-seg-btn';
    btnReal.setAttribute('role', 'radio');

    segWrap.append(btnStudio, btnReal);

    const actWrap = document.createElement('div');
    actWrap.className = hasMobileCamera ? 'rb-actions' : 'rb-actions rb-single-pick';

    const btnPick = document.createElement('button');
    btnPick.type = 'button';
    btnPick.className = hasMobileCamera ? 'rb-btn' : 'rb-btn rb-pick-span';

    const btnCam = document.createElement('button');
    btnCam.type = 'button';
    btnCam.className = 'rb-btn';
    btnCam.hidden = !hasMobileCamera;

    const btnAdjust = document.createElement('button');
    btnAdjust.type = 'button';
    btnAdjust.className = 'rb-btn';

    const btnRemove = document.createElement('button');
    btnRemove.type = 'button';
    btnRemove.className = 'rb-btn rb-btn-danger';

    actWrap.append(btnPick, btnCam, btnAdjust, btnRemove);
    section.append(titleEl, segWrap, actWrap);

    if (dialog) {
      const anchorNode = dialog.querySelector('.lang-row') ||
        dialog.querySelector('#share') ||
        dialog.querySelector('.guide-box') ||
        dialog.querySelector('footer');
      if (anchorNode && anchorNode.parentNode === dialog) {
        dialog.insertBefore(section, anchorNode);
      } else if (anchorNode && anchorNode.parentNode) {
        anchorNode.parentNode.insertBefore(section, anchorNode);
      } else {
        dialog.appendChild(section);
      }
    }

    // --- Framing Capture Overlay & Bottom HUD ---
    const captureLayer = document.createElement('div');
    captureLayer.className = 'rb-capture';
    captureLayer.hidden = true;

    const hud = document.createElement('aside');
    hud.className = 'rb-hud';
    hud.setAttribute('role', 'dialog');
    hud.setAttribute('aria-modal', 'false');
    hud.hidden = true;

    const hudHint = document.createElement('p');
    hudHint.className = 'rb-hud-hint';

    const hudTargets = document.createElement('div');
    hudTargets.className = 'rb-hud-targets';

    const btnTargetObj = document.createElement('button');
    btnTargetObj.type = 'button';
    btnTargetObj.className = 'rb-hud-btn';

    const btnTargetBg = document.createElement('button');
    btnTargetBg.type = 'button';
    btnTargetBg.className = 'rb-hud-btn';

    hudTargets.append(btnTargetObj, btnTargetBg);

    const hudSliders = document.createElement('div');
    hudSliders.className = 'rb-hud-sliders';

    const blurWrap = document.createElement('label');
    blurWrap.className = 'rb-slider-wrap';
    const blurSpan = document.createElement('span');
    const blurInput = document.createElement('input');
    blurInput.type = 'range';
    blurInput.className = 'rb-slider';
    blurInput.min = '0';
    blurInput.max = '100';
    blurInput.step = '1';
    blurWrap.append(blurSpan, blurInput);

    const sizeWrap = document.createElement('label');
    sizeWrap.className = 'rb-slider-wrap';
    const sizeSpan = document.createElement('span');
    const sizeInput = document.createElement('input');
    sizeInput.type = 'range';
    sizeInput.className = 'rb-slider';
    sizeInput.min = '55';
    sizeInput.max = '145';
    sizeInput.step = '1';
    sizeWrap.append(sizeSpan, sizeInput);

    hudSliders.append(blurWrap, sizeWrap);

    const hudFoot = document.createElement('div');
    hudFoot.className = 'rb-hud-foot';

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'rb-hud-btn';

    const btnDone = document.createElement('button');
    btnDone.type = 'button';
    btnDone.className = 'rb-hud-btn rb-primary';

    hudFoot.append(btnReset, btnDone);
    hud.append(hudHint, hudTargets, hudSliders, hudFoot);

    const hudFocusOrder = [btnTargetObj, btnTargetBg, blurInput, sizeInput, btnReset, btnDone];

    const dropOverlay = document.createElement('div');
    dropOverlay.className = 'rb-drop';
    dropOverlay.hidden = true;

    // --- DOM Backdrop Layer (for SVG / Canvas 2D serene object apps) ---
    let domBgWrap = null;
    let domBgCanvas = null;
    if (mode === 'dom') {
      domBgWrap = document.createElement('div');
      domBgWrap.className = 'rb-dom-bg';
      domBgWrap.hidden = true;
      domBgCanvas = document.createElement('canvas');
      domBgCanvas.className = 'rb-dom-canvas';
      domBgWrap.appendChild(domBgCanvas);
      document.body.prepend(domBgWrap);
    }

    document.body.append(captureLayer, hud, dropOverlay);

    function syncTopTone() {
      if (isActive()) {
        const topLuma = Number.isFinite(state.stats.topLuma) ? state.stats.topLuma : state.stats.luma;
        document.documentElement.dataset.rbTone = topLuma < 0.48 ? 'dark' : 'light';
      } else {
        delete document.documentElement.dataset.rbTone;
      }
    }

    function syncUI() {
      const active = isActive();
      syncTopTone();

      titleEl.textContent = t('secTitle');
      segWrap.setAttribute('aria-label', t('secTitle'));
      hud.setAttribute('aria-label', t('adjustFrame'));

      btnStudio.textContent = t('modeStudio');
      btnReal.textContent = t('modeReal');
      btnStudio.setAttribute('aria-checked', active ? 'false' : 'true');
      btnReal.setAttribute('aria-checked', active ? 'true' : 'false');
      btnStudio.tabIndex = active ? -1 : 0;
      btnReal.tabIndex = active ? 0 : -1;

      btnPick.textContent = t('pickPhoto');
      btnCam.textContent = t('takePhoto');
      btnAdjust.textContent = t('adjustFrame');
      btnRemove.textContent = t('removePhoto');

      btnCam.hidden = !hasMobileCamera;
      btnAdjust.hidden = !state.hasPhoto;
      btnRemove.hidden = !state.hasPhoto;

      hudHint.textContent = t('hudHint');
      btnTargetObj.textContent = t('targetObj');
      btnTargetBg.textContent = t('targetBg');
      btnTargetObj.setAttribute('aria-pressed', state.dragTarget === 'obj' ? 'true' : 'false');
      btnTargetBg.setAttribute('aria-pressed', state.dragTarget === 'bg' ? 'true' : 'false');

      blurSpan.textContent = t('blurLabel');
      sizeSpan.textContent = t('sizeLabel');
      blurInput.value = String(Math.round(state.blur * 100));
      sizeInput.value = String(Math.round(currentPose().objScale * 100));

      btnReset.textContent = t('resetFrame');
      btnDone.textContent = t('doneLock');
      dropOverlay.textContent = t('dropHint');

      if (mode === 'dom') renderDomBackdrop();
    }

    // Strict cover-fit UV rectangle: zero overscroll beyond cover overflow so black/clamped edges never appear!
    function computeBgRect(viewW, viewH) {
      const vw = Math.max(1, viewW);
      const vh = Math.max(1, viewH);
      const iw = Math.max(1, state.imgW);
      const ih = Math.max(1, state.imgH);
      const pose = currentPose();
      const viewAspect = vw / vh;
      const imgAspect = iw / ih;
      let baseW, baseH;
      if (viewAspect > imgAspect) {
        baseW = vw;
        baseH = vw / imgAspect;
      } else {
        baseH = vh;
        baseW = vh * imgAspect;
      }
      const drawW = baseW * pose.bgScale;
      const drawH = baseH * pose.bgScale;
      const maxShiftX = Math.max(0, (drawW - vw) * 0.5);
      const maxShiftY = Math.max(0, (drawH - vh) * 0.5);
      const cx = vw * 0.5 + pose.bgX * maxShiftX;
      const cy = vh * 0.5 + pose.bgY * maxShiftY;
      return {
        x: cx - drawW * 0.5,
        y: cy - drawH * 0.5,
        w: drawW,
        h: drawH
      };
    }

    function draw2DBackground(ctx, viewW, viewH, withShadow = true) {
      if (!isActive() || !ctx) return false;
      const rect = computeBgRect(viewW, viewH);
      ctx.save();
      if (state.blur < 0.96) {
        ctx.drawImage(state.sharpCanvas, rect.x, rect.y, rect.w, rect.h);
      }
      if (state.blur > 0.01 && state.blurCanvas) {
        ctx.globalAlpha = clamp(state.blur * 1.04, 0, 1);
        ctx.drawImage(state.blurCanvas, rect.x, rect.y, rect.w, rect.h);
        ctx.globalAlpha = 1;
      }
      if (withShadow) {
        const pose = currentPose();
        const sx = viewW * (0.5 + pose.objX);
        const sy = anchor === 'top'
          ? viewH * (0.12 + pose.objY)
          : viewH * (0.76 + pose.objY);
        const rx = Math.max(48, Math.min(viewW, viewH) * 0.28 * pose.objScale);
        const ry = anchor === 'top' ? rx * 0.45 : rx * 0.17;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(1, ry / rx);
        const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        const alpha = anchor === 'top' ? 0.16 : 0.36;
        grad.addColorStop(0, 'rgba(10, 10, 12, ' + alpha + ')');
        grad.addColorStop(0.55, 'rgba(10, 10, 12, ' + (alpha * 0.42).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(10, 10, 12, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    function renderDomBackdrop() {
      if (mode !== 'dom' || !domBgWrap || !domBgCanvas) return;
      const active = isActive();
      domBgWrap.hidden = !active;
      document.documentElement.classList.toggle('rb-dom-active', active);
      if (stageEl) {
        if (active) {
          const pose = currentPose();
          const vw = window.innerWidth || 1280;
          const vh = window.innerHeight || 800;
          const tx = (pose.objX * vw).toFixed(2);
          const ty = (pose.objY * vh).toFixed(2);
          const pyPct = (getPivotY() * 100).toFixed(0);
          stageEl.style.transformOrigin = `50% ${pyPct}%`;
          stageEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${pose.objScale.toFixed(4)})`;
        } else {
          stageEl.style.transform = '';
          stageEl.style.transformOrigin = '';
        }
      }
      if (!active) {
        if (domBgCanvas.width > 1 || domBgCanvas.height > 1) {
          domBgCanvas.width = 1;
          domBgCanvas.height = 1;
        }
        return;
      }
      const vw = Math.max(1, window.innerWidth || 1280);
      const vh = Math.max(1, window.innerHeight || 800);
      const maxDprByArea = Math.sqrt(MAX_DOM_CANVAS_PIXELS / (vw * vh));
      const dpr = Math.min(2, window.devicePixelRatio || 1, maxDprByArea);
      const cw = Math.max(1, Math.min(3840, Math.round(vw * dpr)));
      const ch = Math.max(1, Math.min(3840, Math.round(vh * dpr)));
      if (domBgCanvas.width !== cw || domBgCanvas.height !== ch) {
        domBgCanvas.width = cw;
        domBgCanvas.height = ch;
      }
      const ctx = domBgCanvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(cw / vw, 0, 0, ch / vh, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      draw2DBackground(ctx, vw, vh, Boolean(options.domContactShadow !== false));
    }

    async function applyPhotoBlob(blob, persist = true) {
      if (!blob || (blob.type && !blob.type.startsWith('image/'))) {
        showToast(t('toastBadFile'));
        return false;
      }
      const mySeq = ++opSeq;
      let decoded;
      try {
        decoded = await decodeImageSource(blob);
      } catch {
        if (mySeq === opSeq) showToast(t('toastBadFile'));
        return false;
      }
      if (mySeq !== opSeq) {
        decoded.close();
        return false;
      }
      const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(decoded.width, decoded.height));
      const tw = Math.max(16, Math.round(decoded.width * scale));
      const th = Math.max(16, Math.round(decoded.height * scale));
      const sharp = document.createElement('canvas');
      sharp.width = tw;
      sharp.height = th;
      const sctx = sharp.getContext('2d');
      sctx.drawImage(decoded.source, 0, 0, tw, th);
      decoded.close();

      const { blurCanvas, stats } = buildBlurAndStats(sharp);

      // Release previous offscreen canvas buffers immediately
      const prevSharp = state.sharpCanvas;
      const prevBlur = state.blurCanvas;

      state.sharpCanvas = sharp;
      state.blurCanvas = blurCanvas;
      state.imgW = tw;
      state.imgH = th;
      state.stats = stats;
      state.hasPhoto = true;
      state.enabled = true;
      state.texVersion++;

      releaseCanvas(prevSharp);
      releaseCanvas(prevBlur);

      // Render immediately before awaiting async JPEG/IndexedDB storage!
      writeConfig(cfgKey, state);
      syncUI();
      onChange();

      if (persist) {
        const jpeg = await canvasToJpegBlob(sharp);
        if (mySeq !== opSeq) return true;
        let savedOk = false;
        if (jpeg) {
          try {
            await savePhotoBlob(dbName, jpeg);
            savedOk = true;
          } catch {}
        }
        if (mySeq === opSeq) {
          showToast(savedOk ? t('toastApplied') : t('toastSessionOnly'));
        }
      }
      return true;
    }

    function enterFraming() {
      if (!isActive()) return;
      preFramingFocus = document.activeElement;
      if (dialog && dialog.open) dialog.close();
      state.framing = true;
      hud.classList.remove('is-dragging');
      captureLayer.hidden = false;
      hud.hidden = false;
      syncUI();
      onEnterFraming();
      onChange();
      btnDone.focus({ preventScroll: true });
    }

    function exitFraming(announce = true) {
      if (!state.framing) return;
      const hadHudFocus = hud.contains(document.activeElement);
      state.framing = false;
      pts.clear();
      hud.classList.remove('is-dragging');
      captureLayer.hidden = true;
      hud.hidden = true;
      writeConfig(cfgKey, state);
      if (hadHudFocus) {
        try { document.activeElement.blur(); } catch {}
        const helpBtn = document.getElementById('help');
        if (preFramingFocus && preFramingFocus !== document.body && document.contains(preFramingFocus) && !dialog?.contains(preFramingFocus)) {
          try { preFramingFocus.focus({ preventScroll: true }); } catch {}
        } else if (helpBtn && !helpBtn.closest('.is-immersive')) {
          try { helpBtn.focus({ preventScroll: true }); } catch {}
        }
      }
      preFramingFocus = null;
      onExitFraming();
      onChange();
      if (announce) showToast(t('toastLocked'));
    }

    // --- UI Event Wiring ---
    function selectStudioMode() {
      if (!state.enabled) return;
      state.enabled = false;
      writeConfig(cfgKey, state);
      syncUI();
      onChange();
    }

    function selectRealMode() {
      if (!state.hasPhoto) {
        fileInput.value = '';
        fileInput.click();
        return;
      }
      state.enabled = true;
      writeConfig(cfgKey, state);
      syncUI();
      onChange();
    }

    btnStudio.onclick = selectStudioMode;
    btnReal.onclick = selectRealMode;

    // Roving radiogroup keyboard navigation (ArrowLeft/Right/Up/Down)
    segWrap.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (document.activeElement === btnStudio) {
          btnReal.focus({ preventScroll: true });
          if (state.hasPhoto) selectRealMode();
        } else {
          btnStudio.focus({ preventScroll: true });
          selectStudioMode();
        }
      }
    });

    btnPick.onclick = () => { fileInput.value = ''; fileInput.click(); };
    btnCam.onclick = () => { cameraInput.value = ''; cameraInput.click(); };
    btnAdjust.onclick = () => {
      state.enabled = true;
      writeConfig(cfgKey, state);
      enterFraming();
    };
    btnRemove.onclick = async () => {
      const mySeq = ++opSeq;
      exitFraming(false);
      const prevSharp = state.sharpCanvas;
      const prevBlur = state.blurCanvas;
      state.enabled = false;
      state.hasPhoto = false;
      state.sharpCanvas = null;
      state.blurCanvas = null;
      state.portrait = defaultPose();
      state.landscape = defaultPose();
      state.texVersion++;
      releaseCanvas(prevSharp);
      releaseCanvas(prevBlur);
      writeConfig(cfgKey, state);
      syncUI();
      onChange();
      try { await deletePhotoBlob(dbName); } catch {}
      if (mySeq === opSeq) showToast(t('toastRemoved'));
    };

    fileInput.onchange = () => {
      const f = fileInput.files && fileInput.files[0];
      if (f) applyPhotoBlob(f, true);
    };
    cameraInput.onchange = () => {
      const f = cameraInput.files && cameraInput.files[0];
      if (f) applyPhotoBlob(f, true);
    };

    btnTargetObj.onclick = () => { state.dragTarget = 'obj'; syncUI(); };
    btnTargetBg.onclick = () => { state.dragTarget = 'bg'; syncUI(); };

    blurInput.oninput = () => {
      state.blur = clamp(Number(blurInput.value) / 100, 0, 1);
      if (mode === 'dom') renderDomBackdrop();
      onChange();
    };
    blurInput.onchange = () => writeConfig(cfgKey, state);

    sizeInput.oninput = () => {
      const pose = currentPose();
      pose.objScale = clamp(Number(sizeInput.value) / 100, 0.52, 1.48);
      if (mode === 'dom') renderDomBackdrop();
      onChange();
    };
    sizeInput.onchange = () => writeConfig(cfgKey, state);

    btnReset.onclick = () => {
      if (isPortraitViewport()) state.portrait = defaultPose();
      else state.landscape = defaultPose();
      state.blur = 0.22;
      writeConfig(cfgKey, state);
      syncUI();
      onChange();
    };

    btnDone.onclick = () => exitFraming(true);

    // --- Framing Multi-Touch Drag & Pinch / Wheel Zoom (Auto-fades HUD during active drag!) ---
    const pts = new Map();
    let pinchStartDist = 0;
    let pinchStartScale = 1;

    captureLayer.addEventListener('pointerdown', e => {
      if (!state.framing) return;
      e.preventDefault();
      e.stopPropagation();
      try { captureLayer.setPointerCapture(e.pointerId); } catch {}
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      hud.classList.add('is-dragging');
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinchStartDist = Math.max(12, Math.hypot(a.x - b.x, a.y - b.y));
        const pose = currentPose();
        pinchStartScale = state.dragTarget === 'bg' ? pose.bgScale : pose.objScale;
      }
    });

    captureLayer.addEventListener('pointermove', e => {
      if (!state.framing || !pts.has(e.pointerId)) return;
      e.preventDefault();
      e.stopPropagation();
      const prev = pts.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const vw = Math.max(1, window.innerWidth || 1280);
      const vh = Math.max(1, window.innerHeight || 800);
      const pose = currentPose();

      if (pts.size === 1) {
        if (state.dragTarget === 'bg') {
          pose.bgX = clamp(pose.bgX + (dx / vw) * 2.0, -1, 1);
          pose.bgY = clamp(pose.bgY + (dy / vh) * 2.0, -1, 1);
        } else {
          pose.objX = clamp(pose.objX + dx / vw, -0.45, 0.45);
          pose.objY = clamp(pose.objY + dy / vh, -0.45, 0.45);
        }
      } else if (pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const dist = Math.max(12, Math.hypot(a.x - b.x, a.y - b.y));
        const ratio = dist / Math.max(12, pinchStartDist);
        if (state.dragTarget === 'bg') {
          pose.bgScale = clamp(pinchStartScale * ratio, 1.0, 3.2);
        } else {
          pose.objScale = clamp(pinchStartScale * ratio, 0.52, 1.48);
          sizeInput.value = String(Math.round(pose.objScale * 100));
        }
      }
      if (mode === 'dom') renderDomBackdrop();
      onChange();
    });

    function endCapturePointer(e) {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinchStartDist = 0;
      if (pts.size === 0) {
        hud.classList.remove('is-dragging');
        writeConfig(cfgKey, state);
      }
    }
    captureLayer.addEventListener('pointerup', endCapturePointer);
    captureLayer.addEventListener('pointercancel', endCapturePointer);

    captureLayer.addEventListener('wheel', e => {
      if (!state.framing) return;
      e.preventDefault();
      e.stopPropagation();
      const pose = currentPose();
      const factor = Math.exp(-e.deltaY * 0.0014);
      if (state.dragTarget === 'bg') {
        pose.bgScale = clamp(pose.bgScale * factor, 1.0, 3.2);
      } else {
        pose.objScale = clamp(pose.objScale * factor, 0.52, 1.48);
        sizeInput.value = String(Math.round(pose.objScale * 100));
      }
      writeConfig(cfgKey, state);
      if (mode === 'dom') renderDomBackdrop();
      onChange();
    }, { passive: false });

    // Framing Keyboard Handler: Tab focus trap, non-destructive Enter, Arrow-key nudging, background shortcut isolation
    window.addEventListener('keydown', e => {
      if (!state.framing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        exitFraming(true);
        return;
      }
      if (e.key === 'Tab') {
        const idx = hudFocusOrder.indexOf(document.activeElement);
        e.preventDefault();
        e.stopPropagation();
        const nextIdx = idx === -1
          ? 0
          : (idx + (e.shiftKey ? hudFocusOrder.length - 1 : 1)) % hudFocusOrder.length;
        hudFocusOrder[nextIdx].focus({ preventScroll: true });
        return;
      }
      if (e.key === 'Enter') {
        // Let Enter activate focused HUD secondary buttons (Move Object / Move Photo / Reset) normally!
        if (document.activeElement === btnTargetObj || document.activeElement === btnTargetBg || document.activeElement === btnReset) {
          e.stopPropagation();
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        exitFraming(true);
        return;
      }
      const onRange = document.activeElement === blurInput || document.activeElement === sizeInput;
      if (!onRange && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        e.stopPropagation();
        const step = e.shiftKey ? 0.05 : 0.015;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        const pose = currentPose();
        if (state.dragTarget === 'bg') {
          pose.bgX = clamp(pose.bgX + dx * 2, -1, 1);
          pose.bgY = clamp(pose.bgY + dy * 2, -1, 1);
        } else {
          pose.objX = clamp(pose.objX + dx, -0.45, 0.45);
          pose.objY = clamp(pose.objY + dy, -0.45, 0.45);
        }
        writeConfig(cfgKey, state);
        if (mode === 'dom') renderDomBackdrop();
        onChange();
        return;
      }
      // Prevent background app single-key shortcuts (Space, ?, 1-4, F, M, N, P) from firing while framing
      if (!onRange && !(e.key === ' ' && hud.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON')) {
        e.stopPropagation();
      }
    }, true);

    // --- Drag & Drop + Ctrl+V Paste Import (KNOWLEDGE-IMAGE-CANVAS §2.1 compliant) ---
    let dragDepth = 0;
    function hasFileTransfer(dt) {
      if (!dt || !dt.types) return false;
      for (let i = 0; i < dt.types.length; i++) {
        if (dt.types[i] === 'Files') return true;
      }
      return false;
    }
    function hasForeignModalOpen() {
      const openModal = document.querySelector('dialog[open]');
      return Boolean(openModal && openModal !== dialog);
    }
    function resetDragOverlay() {
      dragDepth = 0;
      dropOverlay.hidden = true;
    }

    window.addEventListener('dragenter', e => {
      if (e.defaultPrevented || hasForeignModalOpen() || !hasFileTransfer(e.dataTransfer)) return;
      e.preventDefault();
      dragDepth++;
      dropOverlay.hidden = false;
    });
    window.addEventListener('dragover', e => {
      if (e.defaultPrevented || hasForeignModalOpen() || !hasFileTransfer(e.dataTransfer)) return;
      e.preventDefault();
    });
    window.addEventListener('dragleave', e => {
      if (!hasFileTransfer(e.dataTransfer)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) dropOverlay.hidden = true;
    });
    window.addEventListener('dragend', resetDragOverlay);
    window.addEventListener('blur', resetDragOverlay);
    window.addEventListener('drop', e => {
      if (!hasFileTransfer(e.dataTransfer)) return;
      resetDragOverlay();
      if (e.defaultPrevented || hasForeignModalOpen()) return;
      e.preventDefault();
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files[0]) applyPhotoBlob(files[0], true);
    });

    window.addEventListener('paste', e => {
      if (e.defaultPrevented || hasForeignModalOpen()) return;
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' || activeEl.isContentEditable)) {
        return;
      }
      const cd = e.clipboardData;
      if (!cd) return;
      let imgFile = null;
      if (cd.items) {
        for (let i = 0; i < cd.items.length; i++) {
          const it = cd.items[i];
          if (it.kind === 'file' && it.type && it.type.startsWith('image/')) {
            imgFile = it.getAsFile();
            break;
          }
        }
      }
      if (!imgFile && cd.files && cd.files[0] && cd.files[0].type.startsWith('image/')) {
        imgFile = cd.files[0];
      }
      if (imgFile) {
        e.preventDefault();
        applyPhotoBlob(imgFile, true);
      }
    });

    window.addEventListener('resize', () => {
      if (state.framing) syncUI();
      else if (mode === 'dom') renderDomBackdrop();
      onChange();
    });

    // Observe <html lang="..."> changes automatically across all 13 apps
    const langObserver = new MutationObserver(() => syncUI());
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });

    // --- WebGL 2 Dual-Texture Manager (Sharp + Blurred Environment, auto-shrinks VRAM on removal) ---
    const glSlots = new WeakMap();
    const PLACEHOLDER_PIXEL = new Uint8Array([140, 136, 130, 255]);

    function createPlaceholderTex(gl, unit) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, PLACEHOLDER_PIXEL);
      return tex;
    }

    function resetPlaceholderTex(gl, tex, unit) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, PLACEHOLDER_PIXEL);
    }

    function bindWebGLTextures(gl, sharpUnit = 0, blurUnit = 1) {
      if (!gl) return null;
      let slot = glSlots.get(gl);
      if (!slot || !gl.isTexture(slot.sharpTex)) {
        slot = {
          sharpTex: createPlaceholderTex(gl, sharpUnit),
          blurTex: createPlaceholderTex(gl, blurUnit),
          uploadedVersion: -1,
          hasUploadedPhoto: false
        };
        glSlots.set(gl, slot);
      }
      if (isActive()) {
        if (slot.uploadedVersion !== state.texVersion) {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.activeTexture(gl.TEXTURE0 + sharpUnit);
          gl.bindTexture(gl.TEXTURE_2D, slot.sharpTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, state.sharpCanvas);
          gl.activeTexture(gl.TEXTURE0 + blurUnit);
          gl.bindTexture(gl.TEXTURE_2D, slot.blurTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, state.blurCanvas);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          slot.uploadedVersion = state.texVersion;
          slot.hasUploadedPhoto = true;
        }
      } else if (!state.hasPhoto && slot.hasUploadedPhoto) {
        // Free ~17MB GPU VRAM immediately when photo is removed!
        resetPlaceholderTex(gl, slot.sharpTex, sharpUnit);
        resetPlaceholderTex(gl, slot.blurTex, blurUnit);
        slot.hasUploadedPhoto = false;
        slot.uploadedVersion = -1;
      }
      gl.activeTexture(gl.TEXTURE0 + sharpUnit);
      gl.bindTexture(gl.TEXTURE_2D, slot.sharpTex);
      gl.activeTexture(gl.TEXTURE0 + blurUnit);
      gl.bindTexture(gl.TEXTURE_2D, slot.blurTex);
      return slot;
    }

    function getWebGLUniforms(viewW, viewH) {
      if (!isActive()) {
        return {
          active: 0,
          blur: 0,
          uvTrans: [1, 1, 0, 0],
          objTrans: [0, 0, 1, 0],
          envAvg: state.stats.avg,
          envTop: state.stats.top,
          envBot: state.stats.bot
        };
      }
      const vw = Math.max(1, viewW);
      const vh = Math.max(1, viewH);
      const r = computeBgRect(vw, vh);
      const scaleU = vw / r.w;
      const offU = -r.x / r.w;
      const scaleV = vh / r.h;
      const offV = 1 - (vh - r.y) / r.h;
      const pose = currentPose();
      return {
        active: 1,
        blur: state.blur,
        uvTrans: [scaleU, scaleV, offU, offV],
        objTrans: [pose.objX, -pose.objY, pose.objScale, state.stats.luma],
        envAvg: state.stats.avg,
        envTop: state.stats.top,
        envBot: state.stats.bot
      };
    }

    function toObjectClient(clientX, clientY, rect) {
      if (!isActive()) return [clientX, clientY];
      const vw = Math.max(1, window.innerWidth || 1280);
      const vh = Math.max(1, window.innerHeight || 800);
      const r = rect || (stageEl ? stageEl.getBoundingClientRect() : { left: 0, top: 0, width: vw, height: vh });
      return mapClientToObject(clientX, clientY, r, currentPose(), mode, getPivotY(), vw, vh);
    }

    function fromObjectScreen(sx, sy, viewW, viewH) {
      if (!isActive()) return [sx, sy, 1];
      return mapObjectToScreen(sx, sy, viewW, viewH, currentPose(), getPivotY());
    }

    // Boot: restore persisted photo from IndexedDB asynchronously with opSeq race guard
    syncUI();
    const bootSeq = opSeq;
    (async () => {
      try {
        const blob = await loadPhotoBlob(dbName);
        if (bootSeq !== opSeq) return;
        if (blob) {
          const wantEnabled = saved ? saved.enabled : true;
          await applyPhotoBlob(blob, false);
          if (opSeq === bootSeq + 1) {
            state.enabled = wantEnabled;
            syncUI();
            onChange();
          }
        } else if (state.enabled) {
          state.enabled = false;
          syncUI();
        }
      } catch {
        if (bootSeq === opSeq && state.enabled) {
          state.enabled = false;
          syncUI();
        }
      }
    })();

    return {
      isActive,
      isFraming: () => state.framing,
      enterFraming,
      exitFraming,
      translate: () => syncUI(),
      bindWebGLTextures,
      getWebGLUniforms,
      draw2DBackground,
      renderDomBackdrop,
      toObjectClient,
      fromObjectScreen,
      getPose: () => currentPose(),
      applyPhotoBlob
    };
  }

  createRealBackdrop._testGeometry = { mapClientToObject, mapObjectToScreen };
  globalThis.createRealBackdrop = createRealBackdrop;
})();
