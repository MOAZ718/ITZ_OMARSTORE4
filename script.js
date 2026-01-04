// ========== المتغيرات العامة ==========
const ADMIN_PASSWORD = "OMAR109";
const STORE_PHONE = "01287754157";
let orders = [];

// ========== تهيئة التطبيق ==========
window.onload = function() {
    initializeApp();
};

function initializeApp() {
    // تحميل الطلبات من التخزين المحلي
    loadOrdersFromStorage();
    
    // تعيين كلمة مرور الأدمن الافتراضية إذا لم تكن موجودة
    if (!localStorage.getItem('adminPasswordSet')) {
        localStorage.setItem('adminPasswordSet', 'true');
    }
    
    // إضافة أنماط الرسائل إذا لم تكن موجودة
    addMessageStyles();
}

function loadOrdersFromStorage() {
    try {
        const savedOrders = localStorage.getItem('orders');
        if (savedOrders) {
            orders = JSON.parse(savedOrders);
        } else {
            orders = [];
        }
    } catch (error) {
        console.error('خطأ في تحميل الطلبات:', error);
        orders = [];
    }
}

function saveOrdersToStorage() {
    try {
        localStorage.setItem('orders', JSON.stringify(orders));
    } catch (error) {
        console.error('خطأ في حفظ الطلبات:', error);
        showMessage('❌ حدث خطأ في حفظ البيانات', 'error');
    }
}

// ========== وظائف الباقات ==========
function selectPack(robux) {
    localStorage.setItem('selectedRobux', robux);
    
    // إظهار نموذج الطلب وإخفاء الباقات
    document.getElementById('packCards').classList.add('hidden');
    document.getElementById('orderForm').classList.remove('hidden');
    
    // عرض معلومات الباقة المختارة
    displayPackInfo(robux);
}

function displayPackInfo(robux) {
    const coins = calculateCoins(robux);
    const priceEGP = calculatePriceEGP(robux);
    
    document.getElementById('packInfo').innerHTML = `
        <h4>🎮 الباقة المختارة</h4>
        <div style="margin: 15px 0; font-size: 1.3rem;">
            <div><strong>${robux} Robux</strong></div>
            <div style="color: #ffd369; font-size: 1.5rem; margin: 10px 0;">${coins} Coins</div>
            <div style="color: #a3d2ca;">≈ ${priceEGP} جنيه مصري</div>
        </div>
    `;
}

function calculateCoins(robux) {
    const rates = {
        125: 40,
        250: 80,
        500: 160,
        750: 240,
        1000: 360
    };
    return rates[robux] || Math.round((robux / 125) * 40);
}

function calculatePriceEGP(robux) {
    // سعر تقريبي: 1 Robux ≈ 0.35 جنيه
    const price = robux * 0.35;
    return Math.round(price / 5) * 5; // تقريب لأقرب 5 جنيه
}

// ========== وظائف الطلبات ==========
function sendOrder() {
    // جمع البيانات من النموذج
    const username = document.getElementById('username').value.trim();
    const contact = document.getElementById('contact').value.trim();
    const paymentMethod = document.getElementById('payment-method').value;
    const note = document.getElementById('note').value.trim();
    const robux = localStorage.getItem('selectedRobux');
    
    // التحقق من البيانات
    if (!validateOrderData(username, contact, paymentMethod, robux)) {
        return;
    }
    
    // إنشاء الطلب الجديد
    const newOrder = createOrder(username, contact, paymentMethod, note, robux);
    
    // إضافة الطلب وحفظه
    addOrder(newOrder);
    
    // إظهار رسالة النجاح
    showSuccessMessage(newOrder);
    
    // تفريغ النموذج والعودة للباقات
    setTimeout(() => {
        resetForm();
        goBack();
    }, 3000);
}

function validateOrderData(username, contact, paymentMethod, robux) {
    if (!username) {
        showMessage('❌ يرجى إدخال اسم مستخدم Roblox', 'error');
        return false;
    }
    
    if (!contact) {
        showMessage('❌ يرجى إدخال رقم هاتف للتواصل', 'error');
        return false;
    }
    
    if (!paymentMethod) {
        showMessage('❌ يرجى اختيار طريقة الدفع', 'error');
        return false;
    }
    
    if (!robux) {
        showMessage('❌ لم يتم اختيار باقة', 'error');
        return false;
    }
    
    return true;
}

function createOrder(username, contact, paymentMethod, note, robux) {
    const coins = calculateCoins(robux);
    
    return {
        id: Date.now(),
        user: username,
        robux: parseInt(robux),
        coins: coins,
        contact: contact,
        paymentMethod: paymentMethod,
        paymentText: getPaymentText(paymentMethod),
        note: note,
        status: 'قيد الانتظار',
        date: new Date().toLocaleString('ar-EG'),
        timestamp: Date.now()
    };
}

function getPaymentText(method) {
    const methods = {
        'vodafone': 'فودافون كاش',
        'orange': 'اورنچ كاش'
    };
    return methods[method] || method;
}

function addOrder(order) {
    orders.push(order);
    saveOrdersToStorage();
}
