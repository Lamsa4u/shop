/* =========================================================
   لمسة — صفحة منتج بيجامة شتوية دافئة
   ========================================================= */

const CONFIG = {
  currency: 'دج',
  unitPrice: 2000,
  oldPrice: 2500,
  formEndpoint: 'https://script.google.com/macros/s/AKfycbycyuYi8xa48ddD0lZi5VGynCGvkCHQzCyeGRn-O3f-u24tnAdZeATyWQNNxQj143nZ/exec'
};

/* ---------- عناصر DOM ---------- */
const $    = (s) => document.querySelector(s);
const byId = (id) => document.getElementById(id);

const els = {
  sizes:        byId('sizes'),
  sizeError:    byId('sizeError'),
  sizeGuideBtn: byId('sizeGuideBtn'),
  sizeModal:    byId('sizeModal'),
  closeSizeModal: byId('closeSizeModal'),

  summarySize:  byId('summarySize'),
  summaryTotal: byId('summaryTotal'),
  qtyMinus:     byId('qtyMinus'),
  qtyValue:     byId('qtyValue'),
  qtyPlus:      byId('qtyPlus'),

  orderForm:    byId('orderForm'),
  submitBtn:    byId('submitBtn'),

  scrollToOrder: byId('scrollToOrder'),
  stickyBtn:     byId('stickyBtn'),

  successModal: byId('successModal'),
  successMsg:   byId('successMsg'),
  successClose: byId('successClose'),

  toast:        byId('toast')
};

/* ---------- الحالة ---------- */
let selectedSize = 'M';
let qty = 1;

/* ---------- أدوات ---------- */
const fmt = (n) => n.toLocaleString('en-US') + ' ' + CONFIG.currency;

function updateSummary(){
  els.summarySize.textContent = selectedSize;
  els.qtyValue.textContent = qty;
  els.summaryTotal.textContent = fmt(CONFIG.unitPrice * qty);
}

/* ---------- اختيار المقاس ---------- */
els.sizes.addEventListener('click', (e) => {
  const chip = e.target.closest('.size-chip');
  if(!chip) return;

  selectedSize = chip.dataset.size;
  document.querySelectorAll('.size-chip')
    .forEach(c => c.classList.toggle('active', c === chip));

  els.sizeError.textContent = '';
  updateSummary();
});

/* ---------- الكمية ---------- */
els.qtyMinus.addEventListener('click', () => {
  if(qty > 1){
    qty--;
    updateSummary();
  }
});

els.qtyPlus.addEventListener('click', () => {
  if(qty < 10){
    qty++;
    updateSummary();
  }
});

/* ---------- دليل المقاسات ---------- */
els.sizeGuideBtn.addEventListener('click', () => {
  els.sizeModal.classList.add('open');
});
els.closeSizeModal.addEventListener('click', () => {
  els.sizeModal.classList.remove('open');
});
els.sizeModal.addEventListener('click', (e) => {
  if(e.target === els.sizeModal) els.sizeModal.classList.remove('open');
});

/* ---------- التمرير إلى نموذج الطلب ---------- */
function scrollToOrder(){
  byId('orderSection').scrollIntoView({ behavior:'smooth', block:'start' });
}
els.scrollToOrder.addEventListener('click', scrollToOrder);
els.stickyBtn.addEventListener('click', scrollToOrder);

/* ---------- التحقق من الحقول ---------- */
const PHONE_RE = /^(?:\+213|0)(5|6|7)[0-9]{8}$/;

function setError(id, msg){
  const input = byId(id);
  const err = document.querySelector(`[data-error="${id}"]`);

  if(msg){
    input.classList.add('invalid');
    err.textContent = msg;
  }else{
    input.classList.remove('invalid');
    err.textContent = '';
  }
  return !msg;
}

function validateForm(){
  const name    = byId('fName').value.trim();
  const phone   = byId('fPhone').value.replace(/\s/g, '');
  const address = byId('fAddress').value.trim();

  let ok = true;
  ok = setError('fName',    name.length < 3 ? 'يرجى إدخال الاسم واللقب' : '') && ok;
  ok = setError('fPhone',   PHONE_RE.test(phone) ? '' : 'رقم غير صحيح (مثال: 0661234567)') && ok;

  // العنوان: أي نص أكثر من 4 حروف (عربي أو لاتيني أو أرقام أو رموز)
  if(address.length <= 4){
    ok = setError('fAddress', 'يرجى إدخال عنوان مكون من أكثر من 4 حروف') && ok;
  }else{
    ok = setError('fAddress', '') && ok;
  }

  if(!selectedSize){
    els.sizeError.textContent = 'يرجى اختيار المقاس';
    ok = false;
  }

  return ok;
}

/* ---------- إرسال الطلب ---------- */
els.orderForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  if(!validateForm()){
    showToast('يرجى تصحيح الحقول المطلوبة');
    return;
  }

  const fullName = byId('fName').value.trim();
  const phone    = byId('fPhone').value.trim();
  const address  = byId('fAddress').value.trim();
  const total    = fmt(CONFIG.unitPrice * qty);

  const payload = {
    product: 'بيجامة شتوية دافئة',
    size: selectedSize,
    quantity: qty,
    unitPrice: CONFIG.unitPrice,
    total: total,
    fullName: fullName,
    phone: phone,
    address: address,
    payment: 'عند الاستلام'
  };

  els.submitBtn.disabled = true;
  els.submitBtn.textContent = 'جارٍ إرسال الطلب...';

  try{
    const res = await fetch(CONFIG.formEndpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    openSuccess();

    els.orderForm.reset();
    qty = 1;
    updateSummary();

  }catch(err){
    console.error(err);
    showToast('تعذّر الإرسال، تحقّقي من الاتصال وحاولي مجدداً');
  }finally{
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = 'تأكيد الطلب — الدفع عند الاستلام';
  }
});

/* ---------- النجاح ---------- */
function openSuccess(){
  els.successMsg.textContent = 'سنتواصل معك هاتفياً في أقرب وقت لتأكيد الطلب وموعد التوصيل. الدفع عند الاستلام.';
  els.successModal.classList.add('open');
}

els.successClose.addEventListener('click', () => {
  els.successModal.classList.remove('open');
});
els.successModal.addEventListener('click', (e) => {
  if(e.target === els.successModal) els.successModal.classList.remove('open');
});

/* ---------- الإشعار ---------- */
let toastTimer;
function showToast(msg){
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2200);
}

/* ---------- إغلاق بـ Escape ---------- */
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape'){
    els.sizeModal.classList.remove('open');
    els.successModal.classList.remove('open');
  }
});

/* ---------- الإقلاع ---------- */
updateSummary();