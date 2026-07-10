// ========================================
// 1. القائمة المتنقلة
// ========================================
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.querySelector('nav ul');

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        this.classList.toggle('active');
    });

    document.querySelectorAll('nav ul li a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            if (menuToggle) menuToggle.classList.remove('active');
        });
    });

    document.addEventListener('click', function (e) {
        const header = document.querySelector('.header-container');
        if (header && !header.contains(e.target)) {
            navMenu.classList.remove('active');
            if (menuToggle) menuToggle.classList.remove('active');
        }
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 768) {
            navMenu.classList.remove('active');
            if (menuToggle) menuToggle.classList.remove('active');
        }
    });
}

// ========================================
// 2. بيانات المجموعات
// ========================================
const groupsData = {
    'الثالث الإعدادي': [
        'الطالب الإعدادي بنات – الأحد والأربعاء – 2:30 م (200 ج.م)',
        'الطالب الإعدادي مشتركة – الاثنين والخميس – 2:30 م (200 ج.م)',
        'لصف الثالث الإعدادي بنين – السبت والثلاثاء – 4 (200 ج.م)'
    ],
    'الأول الثانوي': [
        'لصف الأول الثانوي بنات – السبت والثلاثاء – 2:30 م (250 ج.م)',
        'لصف الأول الثانوي بنين – الاثنين والخميس – 4 (250 ج.م)'
    ],
    'الثاني الثانوي': [
        'لصف الثاني الثانوي بنات – الأحد والأربعاء – 4 (300 ج.م)',
        'لصف الثاني الثانوي بنين – السبت والثلاثاء – 4 (300 ج.م)'
    ],
    'الثالث الثانوي (علمي رياضة)': [
        'لصف الثانوي على رياضة – الاثنين والخميس – 5:30 (0 ج.م)'
    ],
    'الثالث الثانوي (الشعبة الأدبية - إحصاء)': [
        'لصف الثالث الثانوي ادبي احصاء – السبت – 12 (200 ج.م)'
    ]
};

// ========================================
// 3. تحديث المجموعات عند تغيير الصف
// ========================================
const gradeSelect = document.getElementById('grade');
const groupSelect = document.getElementById('group');

if (gradeSelect && groupSelect) {
    gradeSelect.addEventListener('change', function () {
        const selectedGrade = this.value;
        groupSelect.innerHTML = '';

        if (selectedGrade && groupsData[selectedGrade]) {
            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = 'اختر المجموعة';
            groupSelect.appendChild(defaultOption);

            groupsData[selectedGrade].forEach(group => {
                const option = document.createElement('option');
                option.value = group;
                option.textContent = group;
                groupSelect.appendChild(option);
            });
            groupSelect.disabled = false;
        } else {
            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = 'اختر الصف أولاً';
            groupSelect.appendChild(defaultOption);
            groupSelect.disabled = true;
        }
    });

    groupSelect.disabled = true;
}

// ========================================
// 4. إرسال الحجز للواتساب + Google Sheets
// ========================================
const bookingForm = document.getElementById('bookingForm');
const formMessage = document.getElementById('formMessage');
const WHATSAPP_NUMBER = '201008827819';

// 🔴 هام: استبدلي هذا الرابط برابط Google Apps Script الخاص بك
const GOOGLE_SCRIPT_URL = 'http://script.googleusercontent.com/macros/echo?user_content_key=AUkAhnQWxw_galuUnenYEq-RTt7iAS6UI2JNTrd5dKwxKy-FIaOSpSs1y3TabOTV3rpGtTe-mCxPhDPLCtRbD6479rHfq7t0ECl99RcE9L7CUtTfyFjYchWp3xAJLrIFBUwztaXFQk9RUHLZSOtEdQ9Ctazm8mO9XuPC2m_Ssvhg7GWhVL_UGDxlkNIA_g_SOPiK_G2y6f6szx_KJj_oZFf_5spTkL8tvz5U2UoR3q6nY-l52O_h--A1xSaO0PtX6U16Epi5gpm2UhjzZ7u18xleZYGaqX4FOA&lib=Mk0Q7-Dd4kOI_cC5kQiWtl46T9N59c_8b/exec';

if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const studentName = document.getElementById('studentName').value.trim();
        const parentPhone = document.getElementById('parentPhone').value.trim();
        const school = document.getElementById('school').value.trim() || 'غير محدد';
        const grade = document.getElementById('grade').value;
        const group = document.getElementById('group').value;

        if (!studentName || !parentPhone || !grade || !group) {
            showMessage('من فضلك املأ جميع الحقول المطلوبة', 'error');
            return;
        }

        // 1. إرسال للواتساب
        const message = `
📚 *حجز جديد - أكاديمية أحمد حاتم للرياضيات*

👤 *اسم الطالب:* ${studentName}
📱 *هاتف ولي الأمر:* ${parentPhone}
🏫 *المدرسة:* ${school}
📖 *الصف الدراسي:* ${grade}
👥 *المجموعة:* ${group}

🕒 تم الإرسال: ${new Date().toLocaleString('ar-EG')}
        `.trim();

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank');

        // 2. إرسال البيانات لـ Google Sheets
        sendToGoogleSheets(studentName, parentPhone, school, grade, group);

        showMessage('✅ تم إرسال الحجز بنجاح! سيتم تحويلك إلى واتساب.', 'success');

        setTimeout(() => {
            bookingForm.reset();
            if (groupSelect) {
                groupSelect.innerHTML = '<option value="">اختر الصف أولاً</option>';
                groupSelect.disabled = true;
            }
            formMessage.style.display = 'none';
        }, 5000);
    });
}

// ========================================
// 5. إرسال البيانات لـ Google Sheets
// ========================================
function sendToGoogleSheets(name, phone, school, grade, group) {
    const data = {
        name: name,
        phone: phone,
        school: school,
        grade: grade,
        group: group,
        timestamp: new Date().toISOString()
    };

    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // مهم عشان تتجاوز مشكلة CORS
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        console.log('✅ تم إرسال البيانات لـ Google Sheets');
    })
    .catch(error => {
        console.error('❌ خطأ في الإرسال:', error);
    });
}

// ========================================
// 6. دالة عرض الرسائل
// ========================================
function showMessage(text, type) {
    if (formMessage) {
        formMessage.textContent = text;
        formMessage.className = 'form-message ' + type;
        formMessage.style.display = 'block';
    }
}